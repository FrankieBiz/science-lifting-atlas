import {
  Color,
  MeshPhysicalMaterial,
  ShaderChunk,
  type ColorRepresentation,
  type WebGLProgramParametersWithUniforms,
} from 'three';

/**
 * Satin-matte tissue material.
 *
 * A MeshPhysicalMaterial with three cheap additions instead of real subsurface
 * scattering (which costs a framebuffer read per pixel on phones):
 *
 * - wrap lighting on the diffuse term only, tinted warm, so the terminator
 *   softens into a faint red bleed the way clay or flesh does;
 * - a per-vertex tissue mask (geometry attribute `tissue`, R channel) that
 *   blends tendon/cartilage areas toward a paler, slightly glossier tone;
 * - a per-vertex baked ambient occlusion term (G channel), applied to
 *   indirect light fully and to direct light partially, for crevice depth.
 *
 * Every instance shares one shader program; only uniforms differ.
 */
export interface TissueOptions {
  color: ColorRepresentation;
  secondaryColor: ColorRepresentation;
  roughness: number;
  secondaryRoughness?: number;
  sheen?: number;
  sheenColor?: ColorRepresentation;
  sheenRoughness?: number;
  scatterColor?: ColorRepresentation;
  scatterWrap?: number;
  aoStrength?: number;
  cavityStrength?: number;
}

export interface TissueUniforms {
  uSecondaryColor: { value: Color };
  uSecondaryRoughness: { value: number };
  uScatterColor: { value: Color };
  uScatterWrap: { value: number };
  uAoStrength: { value: number };
  uCavityStrength: { value: number };
  uTint: { value: Color };
  uTintAmount: { value: number };
}

export type TissueMaterial = MeshPhysicalMaterial & {
  userData: { tissue: TissueUniforms };
};

const DIFFUSE_LINE =
  'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );';

const PATCHED_LIGHTS = ShaderChunk.lights_physical_pars_fragment.replace(
  DIFFUSE_LINE,
  /* glsl */ `
	float rawNL = dot( geometryNormal, directLight.direction );
	float wrapNL = saturate( ( rawNL + uScatterWrap ) / ( 1.0 + uScatterWrap ) );
	vec3 scatterIrradiance = max( wrapNL - saturate( rawNL ), 0.0 ) * uScatterColor * directLight.color;
	reflectedLight.directDiffuse += ( irradiance + scatterIrradiance ) * diffuseBRDF * ( 1.0 - F );`,
);

if (PATCHED_LIGHTS === ShaderChunk.lights_physical_pars_fragment) {
  // Fail loudly in development if a three.js upgrade moves the line.
  console.warn('body-explorer: wrap-lighting patch did not apply');
}

export function createTissueMaterial(options: TissueOptions): TissueMaterial {
  const material = new MeshPhysicalMaterial({
    color: options.color,
    roughness: options.roughness,
    metalness: 0,
    sheen: options.sheen ?? 0,
    sheenColor: new Color(options.sheenColor ?? 0xffffff),
    sheenRoughness: options.sheenRoughness ?? 0.6,
    specularIntensity: 0.5,
  }) as TissueMaterial;

  const uniforms: TissueUniforms = {
    uSecondaryColor: { value: new Color(options.secondaryColor) },
    uSecondaryRoughness: {
      value: options.secondaryRoughness ?? options.roughness,
    },
    uScatterColor: { value: new Color(options.scatterColor ?? 0x000000) },
    uScatterWrap: { value: options.scatterWrap ?? 0.0 },
    uAoStrength: { value: options.aoStrength ?? 0 },
    uCavityStrength: { value: options.cavityStrength ?? 0 },
    uTint: { value: new Color(0xffffff) },
    uTintAmount: { value: 0 },
  };
  material.userData = { tissue: uniforms };

  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 tissue;\nvarying vec2 vTissue;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvTissue = tissue.rg;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
varying vec2 vTissue;
uniform vec3 uSecondaryColor;
uniform float uSecondaryRoughness;
uniform vec3 uScatterColor;
uniform float uScatterWrap;
uniform float uAoStrength;
uniform float uCavityStrength;
uniform vec3 uTint;
uniform float uTintAmount;`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
diffuseColor.rgb = mix( diffuseColor.rgb, uSecondaryColor, smoothstep( 0.15, 0.85, vTissue.r ) );
diffuseColor.rgb = mix( diffuseColor.rgb, uTint, uTintAmount );`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, uSecondaryRoughness, smoothstep( 0.15, 0.85, vTissue.r ) );`,
      )
      .replace('#include <lights_physical_pars_fragment>', PATCHED_LIGHTS)
      .replace(
        '#include <aomap_fragment>',
        /* glsl */ `#include <aomap_fragment>
float bakedAo = mix( 1.0, vTissue.g, uAoStrength );
reflectedLight.indirectDiffuse *= bakedAo;
reflectedLight.indirectSpecular *= bakedAo * bakedAo;
#ifdef USE_SHEEN
sheenSpecularIndirect *= bakedAo;
#endif
float cavity = mix( 1.0, vTissue.g, uCavityStrength );
reflectedLight.directDiffuse *= cavity;
reflectedLight.directSpecular *= cavity;`,
      );
  };
  material.customProgramCacheKey = () => 'sbla-tissue-v1';
  return material;
}
