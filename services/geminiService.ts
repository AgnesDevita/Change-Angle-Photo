
import { GoogleGenAI, Modality } from "@google/genai";
import type { GeneratedContent } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImageView = async (
  base64ImageData: string,
  mimeType: string,
  yaw: number,
  pitch: number,
  shotType?: string,
  focusDetail?: string,
  style?: string,
  promptInfluence: number = 70,
  manualPrompt?: string,
): Promise<GeneratedContent> => {
  const model = 'gemini-2.5-flash-image';
  
  let shotInstruction = '';
  switch (shotType) {
    case 'wide':
      shotInstruction = 'This must be a wide shot, showing the entire object with some space around it.';
      break;
    case 'closeup':
      shotInstruction = 'This must be a close-up shot, focusing tightly on the object, filling most of the frame.';
      break;
    case 'extreme-closeup':
      shotInstruction = 'This must be an extreme close-up shot. Select an interesting, intricate detail of the object and fill the entire frame with it.';
      break;
    default:
      shotInstruction = 'Render the object realistically from this new viewpoint.';
  }
  
  let influenceInstruction = `**INFLUENCE STRENGTH (${promptInfluence}%):** This percentage dictates how strongly to apply the 'Style/Pose' and 'Focus Detail' instructions. High values mean these instructions are paramount. Low values mean they are subtle suggestions.`;

  let focusInstruction = '';
  if (focusDetail && focusDetail.trim().length > 0) {
    const detail = focusDetail.trim();
    if (shotType === 'extreme-closeup' || shotType === 'closeup') {
        shotInstruction = `This must be an extreme close-up shot. You must focus specifically on this detail: "${detail}". Fill the entire frame with this detail.`;
    } else {
        if (promptInfluence < 30) {
            focusInstruction = `Subtly hint at this detail: "${detail}".`;
        } else if (promptInfluence < 70) {
            focusInstruction = `Pay special attention to and ensure a clear view of this detail: "${detail}".`;
        } else {
            focusInstruction = `**CRITICAL FOCUS:** The following detail is the most important part of the shot and must be emphasized: "${detail}".`;
        }
    }
  }

  let styleInstruction = '';
  if (style && style.trim().length > 0) {
    const styleName = style.trim();
    if (promptInfluence < 30) {
        styleInstruction = `**STYLE & POSE:** Add a subtle hint of a **${styleName}** style. The pose should be natural with a slight inclination towards this theme.`;
    } else if (promptInfluence < 70) {
        styleInstruction = `**STYLE & POSE:** The object must be presented in a **${styleName}** style. If the object is a person, character, or mannequin, they must adopt a dynamic and expressive pose consistent with the '${styleName}' theme. The overall mood and lighting should also reflect this style.`;
    } else {
        styleInstruction = `**DOMINANT STYLE & POSE:** The **${styleName}** style is the primary theme and must be immediately obvious and highly expressive. The pose, lighting, and mood must strongly reflect '${styleName}'. This instruction takes precedence over minor details of the original object if they conflict with the style.`;
    }
  }

  let finalUserInstructions = '';
  if (manualPrompt && manualPrompt.trim().length > 0) {
      finalUserInstructions = `**MANUAL OVERRIDE:** The user has provided a direct instruction that takes precedence over Style, Focus, and Shot Type. Follow this instruction precisely while adhering to the new camera perspective: "${manualPrompt.trim()}"`;
  } else {
      finalUserInstructions = `
        ${influenceInstruction}
        ${shotInstruction}
        ${focusInstruction}
        ${styleInstruction}
      `;
  }

  const backgroundInstruction = '**BACKGROUND & ENVIRONMENT:** The object must remain in its original environment as seen in the reference image. When generating the new perspective, you must convincingly and realistically extend the background and environment. The newly visible parts of the scene must seamlessly match the style, lighting, and context of the original background.';
  
  const lightingInstruction = `
**Lighting:** The lighting in the generated image must **perfectly match** the lighting conditions of the original reference image. This includes the direction, color, intensity, and quality (e.g., hard shadows from a direct sun, soft diffused light from an overcast sky) of all light sources. **Do not alter the original lighting in any way.**`;
  
  const parts: any[] = [
    {
      inlineData: {
        data: base64ImageData,
        mimeType: mimeType,
      },
    },
  ];

  const prompt = `
**PRIMARY DIRECTIVE: Your sole function is to generate a new, photorealistic image of the object shown in the reference image, but from a different camera perspective. You must adhere to the following rules without exception.**

- **OBJECT IMMUTABILITY:** The object in the generated image must be **identical** to the object in the reference image. This includes, but is not limited to, its design, color, logos, patterns, and any other defining characteristics. Pay special attention to preserving all surface details: the exact **texture**, **material properties**, and any **wear and tear** (scratches, scuffs, fading) must be replicated perfectly. You are **strictly forbidden** from altering, adding, removing, or "improving" any aspect of the object.
- **REFERENCE IMAGE IS ABSOLUTE:** The provided image is the absolute ground truth. Your output must look like a photograph of the very same item, just taken from a new angle. Do not invent details not visible; if a part of the object is ambiguous, render it as faithfully as possible based on the visible information.
- **STRICT FOCUS ON OBJECT DETAILS:** Concentrate all your processing on replicating the original object's details with the highest possible fidelity. The final image's success is measured by how accurately it represents the source object from the specified new viewpoint.

**New Camera Perspective:**
- Yaw: ${yaw}° (Rotation around the vertical axis. Positive is left, negative is right.)
- Pitch: ${pitch}° (Tilt up/down. Positive is looking down, negative is looking up.)

**Coordinate System Reminder:**
- Yaw 0°, Pitch 0°: Direct front, eye-level view.
- Yaw 90°: Direct right-side view.
- Yaw -90°: Direct left-side view.
- Pitch 90°: Direct top-down view.

${finalUserInstructions}
${backgroundInstruction}
${lightingInstruction}

After generating the image, provide a brief, single-paragraph technical description of the new camera perspective, confirming the angles and any specific shot, focus, or style instructions you followed.
`;

  parts.push({ text: prompt });

  const request = {
    model,
    contents: {
      parts: parts,
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  };

  const response = await ai.models.generateContent(request);

  const result: GeneratedContent = { image: null, text: null, yaw, pitch, style, promptInfluence, isUpscaled: false };

  if (response.candidates && response.candidates.length > 0) {
    const responseParts = response.candidates[0].content.parts;
    for (const part of responseParts) {
      if (part.inlineData && part.inlineData.data) {
        result.image = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      } else if (part.text) {
        result.text = part.text;
      }
    }
  }

  if (!result.image) {
    throw new Error("The API did not return an image. It might be due to a safety policy violation or an internal error.");
  }

  return result;
};

export const generateFocusPrompt = async (
  base64ImageData: string,
  mimeType: string
): Promise<string> => {
    const model = 'gemini-2.5-flash';
    const prompt = `
Analyze the provided image of an object. Identify the 3-5 most prominent, distinct, or interesting visual details on the object.
Describe these details concisely. Your response must be a single string of comma-separated values.
Do not use markdown or any other formatting.

Example response: "the red stitching on the collar, brass buttons with an anchor emblem, a slightly frayed cuff, the coarse texture of the fabric"
`;

    const response = await ai.models.generateContent({
        model,
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64ImageData,
                        mimeType: mimeType,
                    },
                },
                {
                    text: prompt,
                },
            ],
        },
    });
    
    return response.text.trim();
};
