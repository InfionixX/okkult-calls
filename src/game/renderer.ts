// ============================================================
// OKKULT CALLS — WebGL2 Renderer
// Low-res framebuffer (320×240) upscaled for pixel-art look
// ============================================================

import type { GameAssets } from './assets';

export interface GLRenderer {
    gl: WebGL2RenderingContext;
    canvas: HTMLCanvasElement;
    program: WebGLProgram;
    spriteProgram: WebGLProgram;
    textures: Map<string, WebGLTexture>;
    quadVAO: WebGLVertexArrayObject;
    width: number;
    height: number;
}

// ── Shader Sources ──

const VERT_SRC = `#version 300 es
precision mediump float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUV;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;

out vec2 vUV;
out float vDepth;

void main() {
    vec4 viewPos = uView * uModel * vec4(aPos, 1.0);
    gl_Position = uProjection * viewPos;
    vUV = aUV;
    vDepth = -viewPos.z;
}
`;

const FRAG_SRC = `#version 300 es
precision mediump float;

in vec2 vUV;
in float vDepth;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform float uAmbient;
uniform vec3 uTintColor;
uniform float uTintStrength;

void main() {
    vec4 tex = texture(uTexture, vUV);
    // Distance fog
    float fog = clamp(1.0 - (vDepth - 2.0) / 18.0, 0.2, 1.0);
    vec3 color = tex.rgb * uAmbient * fog;
    color = mix(color, uTintColor, uTintStrength);
    fragColor = vec4(color, tex.a);
}
`;

const SPRITE_VERT_SRC = `#version 300 es
precision mediump float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUV;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;

out vec2 vUV;
out float vDepth;

void main() {
    vec4 viewPos = uView * uModel * vec4(aPos, 1.0);
    gl_Position = uProjection * viewPos;
    vUV = aUV;
    vDepth = -viewPos.z;
}
`;

const SPRITE_FRAG_SRC = `#version 300 es
precision mediump float;

in vec2 vUV;
in float vDepth;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform float uFlash;

void main() {
    vec4 tex = texture(uTexture, vUV);
    if (tex.a < 0.1) discard;
    float fog = clamp(1.0 - (vDepth - 2.0) / 18.0, 0.3, 1.0);
    vec3 color = mix(tex.rgb * fog, vec3(1.0, 1.0, 1.0), uFlash);
    fragColor = vec4(color, tex.a);
}
`;

// ── Compile helpers ──

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
    }
    return shader;
}

function createProgram(gl: WebGL2RenderingContext, vSrc: string, fSrc: string): WebGLProgram {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER, vSrc));
    gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, fSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(prog));
    }
    return prog;
}

// ── Texture from canvas ──

export function textureFromCanvas(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, wrap: boolean = true): WebGLTexture {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return tex;
}

// ── Init renderer ──

export function initRenderer(canvas: HTMLCanvasElement, width: number, height: number): GLRenderer {
    canvas.width = width;
    canvas.height = height;

    const gl = canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        desynchronized: true,
    })!;

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.02, 0.02, 0.05, 1.0);

    const program = createProgram(gl, VERT_SRC, FRAG_SRC);
    const spriteProgram = createProgram(gl, SPRITE_VERT_SRC, SPRITE_FRAG_SRC);

    // Create a unit quad VAO
    const quadVAO = gl.createVertexArray()!;
    gl.bindVertexArray(quadVAO);

    // prettier-ignore
    const quadVerts = new Float32Array([
        // pos (x,y,z)       uv (u,v)
        -0.5, -0.5, 0.0, 0, 1,
        0.5, -0.5, 0.0, 1, 1,
        0.5, 0.5, 0.0, 1, 0,
        -0.5, -0.5, 0.0, 0, 1,
        0.5, 0.5, 0.0, 1, 0,
        -0.5, 0.5, 0.0, 0, 0,
    ]);

    const vbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);

    gl.bindVertexArray(null);

    return {
        gl, canvas, program, spriteProgram,
        textures: new Map(),
        quadVAO,
        width, height,
    };
}

// ── Load textures from assets ──

export function loadTextures(renderer: GLRenderer, assets: GameAssets) {
    const { gl, textures } = renderer;
    textures.set('wall', textureFromCanvas(gl, assets.wallTexture));
    textures.set('floor', textureFromCanvas(gl, assets.floorTexture));
    textures.set('ceiling', textureFromCanvas(gl, assets.ceilingTexture));
    textures.set('ghost', textureFromCanvas(gl, assets.ghostSprite, false));
    textures.set('werewolf', textureFromCanvas(gl, assets.werewolfSprite, false));
    textures.set('demon', textureFromCanvas(gl, assets.demonSprite, false));
}

// ── Matrix helpers ──

export function mat4Perspective(fov: number, aspect: number, near: number, far: number): Float32Array {
    const f = 1.0 / Math.tan(fov / 2);
    const nf = 1.0 / (near - far);
    // prettier-ignore
    return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0,
    ]);
}

export function mat4Identity(): Float32Array {
    // prettier-ignore
    return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1,
    ]);
}

export function mat4Translate(out: Float32Array, x: number, y: number, z: number): Float32Array {
    out[12] = x;
    out[13] = y;
    out[14] = z;
    return out;
}

export function mat4Scale(out: Float32Array, sx: number, sy: number, sz: number): Float32Array {
    out[0] = sx;
    out[5] = sy;
    out[10] = sz;
    return out;
}

export function mat4RotateY(angle: number): Float32Array {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    // prettier-ignore
    return new Float32Array([
        c, 0, s, 0,
        0, 1, 0, 0,
        -s, 0, c, 0,
        0, 0, 0, 1,
    ]);
}

export function mat4RotateX(angle: number): Float32Array {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    // prettier-ignore
    return new Float32Array([
        1, 0, 0, 0,
        0, c, -s, 0,
        0, s, c, 0,
        0, 0, 0, 1,
    ]);
}

export function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
    const out = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            out[i * 4 + j] =
                a[0 * 4 + j] * b[i * 4 + 0] +
                a[1 * 4 + j] * b[i * 4 + 1] +
                a[2 * 4 + j] * b[i * 4 + 2] +
                a[3 * 4 + j] * b[i * 4 + 3];
        }
    }
    return out;
}

// View matrix from yaw/pitch + position
export function mat4LookFPS(posX: number, posY: number, posZ: number, yaw: number, pitch: number): Float32Array {
    const rotX = mat4RotateX(-pitch);
    const rotY = mat4RotateY(-yaw);
    const rot = mat4Multiply(rotX, rotY);
    const trans = mat4Identity();
    mat4Translate(trans, -posX, -posY, -posZ);
    return mat4Multiply(rot, trans);
}

// ── Draw helpers ──

export function drawQuad(
    renderer: GLRenderer,
    program: WebGLProgram,
    projection: Float32Array,
    view: Float32Array,
    model: Float32Array,
    texture: WebGLTexture,
    uniforms?: Record<string, number | number[]>
) {
    const { gl, quadVAO } = renderer;
    gl.useProgram(program);

    gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uProjection'), false, projection);
    gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uView'), false, view);
    gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uModel'), false, model);

    if (uniforms) {
        for (const [k, v] of Object.entries(uniforms)) {
            const loc = gl.getUniformLocation(program, k);
            if (loc === null) continue;
            if (Array.isArray(v)) {
                if (v.length === 3) gl.uniform3fv(loc, v);
                else if (v.length === 4) gl.uniform4fv(loc, v);
            } else {
                gl.uniform1f(loc, v);
            }
        }
    }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, 'uTexture'), 0);

    gl.bindVertexArray(quadVAO);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
}

export function clearFrame(renderer: GLRenderer) {
    const { gl } = renderer;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}
