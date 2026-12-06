import {
  Color,
  MeshPhysicalMaterial,
  ShaderChunk,
  Vector3,
  type ColorRepresentation,
  type WebGLProgramParametersWithUniforms,
} from 'three';

/**
 * Satin-matte tissue material.
 *
 * A MeshPhysicalMaterial with cheap additions instead of real subsurface
 * scattering or texture maps (no UVs exist on the source anatomy):
 *
 * - warm wrap lighting on the diffuse term only, so the terminator softens
 *   into a faint red bleed the way clay or flesh does;
 * - a per-vertex tissue mask (attribute `tissue`, R) that blends tendon and
 *   cartilage toward a paler, glossier tone;
 * - per-vertex baked ambient occlusion (`tissue`, G) on indirect light and,
 *   partly, on direct light for crevice depth;
 * - procedural fibre relief: anisotropic 3D value noise stretched along the
 *   muscle's principal axis, applied as a screen-space bump (no tangents or
 *   UVs needed) and faded out where it would alias;
 * - optional low-frequency mottling and an exposure-based lift (worn,
 *   polished ivory on convex bone);
 * - a soft edge falloff (deeper, redder tone toward the silhouette) that
 *   gives tissue the weight of a subsurface material without a blur pass;
 * - a horizontal section plane for layer peeling: fragments above it are
 *   cut away, the exposed inside of a closed shell is shaded as a matte
 *   section, and a hairline marks the cut. Surfaces stay opaque and
 *   depth-correct mid-peel (no stipple, no intersecting veils).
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
  /** Fibre relief height in metres (0 disables). */
  fiberHeight?: number;
  /** Fibre spacing across the axis, cycles per metre. */
  fiberFrequency?: number;
  /** Low-frequency colour mottling amount (0..0.2). */
  mottle?: number;
  /** Brighten exposed convex areas (polished edge), 0..0.15. */
  edgeLift?: number;
  /** Multiplier reached at the silhouette (1 = no falloff). */
  edgeFalloff?: ColorRepresentation;
  /** Colour of the inside of a cut shell while peeling. */
  sectionColor?: ColorRepresentation;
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
  uFiberAxis: { value: Vector3 };
  uFiberHeight: { value: number };
  uFiberFrequency: { value: number };
  uMottle: { value: number };
  uEdgeLift: { value: number };
  /** Isolation dimming, applied after the tendon/cartilage blend. */
  uDim: { value: number };
  uDimColor: { value: Color };
  uEdgeFalloff: { value: Color };
  /** World-space height of the peel section plane (fragments above are cut). */
  uClipY: { value: number };
  uSectionColor: { value: Color };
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

const NOISE = /* glsl */ `
float bxHash( vec3 p ) {
	p = fract( p * 0.3183099 + 0.1 );
	p *= 17.0;
	return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float bxNoise( vec3 x ) {
	vec3 i = floor( x );
	vec3 f = fract( x );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix(
		mix( mix( bxHash( i ), bxHash( i + vec3( 1, 0, 0 ) ), f.x ),
			mix( bxHash( i + vec3( 0, 1, 0 ) ), bxHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
		mix( mix( bxHash( i + vec3( 0, 0, 1 ) ), bxHash( i + vec3( 1, 0, 1 ) ), f.x ),
			mix( bxHash( i + vec3( 0, 1, 1 ) ), bxHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ),
		f.z );
}
vec3 bxPerturb( vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir ) {
	vec3 sigmaX = dFdx( surfPos );
	vec3 sigmaY = dFdy( surfPos );
	vec3 r1 = cross( sigmaY, surfNorm );
	vec3 r2 = cross( surfNorm, sigmaX );
	float det = dot( sigmaX, r1 ) * faceDir;
	vec3 grad = sign( det ) * ( dHdxy.x * r1 + dHdxy.y * r2 );
	return normalize( abs( det ) * surfNorm - grad );
}
`;

/** Section-plane height that cuts nothing. */
export const NO_CLIP = 100;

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
    uFiberAxis: { value: new Vector3(0, 1, 0) },
    uFiberHeight: { value: options.fiberHeight ?? 0 },
    uFiberFrequency: { value: options.fiberFrequency ?? 300 },
    uMottle: { value: options.mottle ?? 0 },
    uEdgeLift: { value: options.edgeLift ?? 0 },
    uDim: { value: 0 },
    uDimColor: { value: new Color(0x2a2a2c) },
    uEdgeFalloff: { value: new Color(options.edgeFalloff ?? 0xffffff) },
    uClipY: { value: NO_CLIP },
    uSectionColor: {
      value: new Color(options.sectionColor ?? options.color),
    },
  };
  material.userData = { tissue: uniforms };

  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 tissue;\nvarying vec2 vTissue;\nvarying vec3 vBodyPos;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvTissue = tissue.rg;',
      )
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvBodyPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
varying vec2 vTissue;
varying vec3 vBodyPos;
uniform vec3 uSecondaryColor;
uniform float uSecondaryRoughness;
uniform vec3 uScatterColor;
uniform float uScatterWrap;
uniform float uAoStrength;
uniform float uCavityStrength;
uniform vec3 uTint;
uniform float uTintAmount;
uniform vec3 uFiberAxis;
uniform float uFiberHeight;
uniform float uFiberFrequency;
uniform float uMottle;
uniform float uEdgeLift;
uniform float uDim;
uniform vec3 uDimColor;
uniform vec3 uEdgeFalloff;
uniform float uClipY;
uniform vec3 uSectionColor;
${NOISE}`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        /* glsl */ `#include <clipping_planes_fragment>
if ( vBodyPos.y > uClipY ) discard;
float sectionLine = 1.0 - smoothstep( 0.0, 0.0035, uClipY - vBodyPos.y );`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
float tendonMask = smoothstep( 0.15, 0.85, vTissue.r );
diffuseColor.rgb = mix( diffuseColor.rgb, uSecondaryColor, tendonMask );
if ( uMottle > 0.0 ) {
	float mottle = bxNoise( vBodyPos * 34.0 );
	diffuseColor.rgb *= 1.0 + ( mottle - 0.5 ) * uMottle;
}
diffuseColor.rgb *= 1.0 + uEdgeLift * ( 1.0 - uDim ) * ( vTissue.g - 0.6 );
diffuseColor.rgb = mix( diffuseColor.rgb, uDimColor, uDim );
diffuseColor.rgb = mix( diffuseColor.rgb, uTint, uTintAmount );
// The inside of a shell exposed by the peel section reads as matte tissue.
if ( ! gl_FrontFacing ) diffuseColor.rgb = uSectionColor * ( 1.0 - 0.6 * uDim );`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, uSecondaryRoughness, smoothstep( 0.15, 0.85, vTissue.r ) );`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
if ( uFiberHeight > 0.0 ) {
	// Muscles are joined left+right: mirror the axis on the body's other side.
	vec3 axis = normalize( vec3( uFiberAxis.x * sign( vBodyPos.x + 1e-5 ), uFiberAxis.yz ) );
	vec3 side = normalize( cross( axis, abs( axis.y ) < 0.92 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 ) ) );
	vec3 third = cross( axis, side );
	vec3 q = vec3( dot( vBodyPos, axis ) * uFiberFrequency * 0.025,
		dot( vBodyPos, side ) * uFiberFrequency,
		dot( vBodyPos, third ) * uFiberFrequency );
	// Fade the relief where a fibre is smaller than about a pixel, and skip
	// the noise entirely there (the full-body view pays almost nothing).
	float footprint = length( fwidth( q.yz ) );
	float fade = 1.0 - smoothstep( 0.12, 0.45, footprint );
	float h = fade > 0.0
		? bxNoise( q ) * 0.82 + bxNoise( q * vec3( 1.0, 2.3, 2.3 ) + 13.1 ) * 0.18
		: 0.0;
	float relief = h * uFiberHeight * fade * ( 1.0 - 0.75 * smoothstep( 0.15, 0.85, vTissue.r ) );
	normal = bxPerturb( - vViewPosition, normal, vec2( dFdx( relief ), dFdy( relief ) ), faceDirection );
}`,
      )
      .replace('#include <lights_physical_pars_fragment>', PATCHED_LIGHTS)
      .replace(
        '#include <aomap_fragment>',
        /* glsl */ `#include <aomap_fragment>
float aoTerm = max( vTissue.g, 0.32 );
float bakedAo = mix( 1.0, aoTerm, uAoStrength );
reflectedLight.indirectDiffuse *= bakedAo;
reflectedLight.indirectSpecular *= bakedAo * bakedAo;
#ifdef USE_SHEEN
sheenSpecularIndirect *= bakedAo;
#endif
float cavity = mix( 1.0, aoTerm * aoTerm, uCavityStrength );
reflectedLight.directDiffuse *= cavity;
reflectedLight.directSpecular *= cavity;`,
      )
      .replace(
        '#include <opaque_fragment>',
        /* glsl */ `// Edge falloff: tissue deepens toward the silhouette, as light that
// enters a translucent volume at grazing angles is absorbed before it exits.
float facing = saturate( dot( normal, normalize( vViewPosition ) ) );
outgoingLight *= mix( uEdgeFalloff, vec3( 1.0 ), smoothstep( 0.02, 0.7, facing ) );
// Isolation dimming also quiets highlights and sheen, so dimmed bone
// recedes instead of reading as a grey, glossy second subject.
outgoingLight *= 1.0 - 0.55 * uDim;
// A hairline where the peel section cuts the surface.
outgoingLight = mix( outgoingLight, vec3( 0.86, 0.82, 0.78 ), sectionLine * 0.55 * float( uClipY < 50.0 ) );
#include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => 'sbla-tissue-v4';
  return material;
}
