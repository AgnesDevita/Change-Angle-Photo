
import React from 'react';
import { getYawDescription, getPitchDescription } from '../utils/promptUtils';

interface PromptPreviewProps {
    yaw: number;
    pitch: number;
    shotType?: string;
}

export const PromptPreview: React.FC<PromptPreviewProps> = ({ yaw, pitch, shotType }) => {
    const yawDesc = getYawDescription(yaw);
    const pitchDesc = getPitchDescription(pitch);

    const getShotDescription = (type?: string) => {
        if (!type) return null;
        switch (type) {
            case 'wide': return 'Wide Shot';
            case 'closeup': return 'Close Up';
            case 'extreme-closeup': return 'Extreme Close Up';
            default: return null;
        }
    }

    const shotDesc = getShotDescription(shotType);

    return (
        <div className="mt-4 p-3 bg-base-bg/50 rounded-sm text-sm text-center border border-metal-dark/30">
            <h4 className="font-semibold text-text-secondary mb-1 uppercase tracking-wider text-xs">Perspective Preview</h4>
            <p className="text-glow-green font-medium capitalize">
                {shotDesc ? `${shotDesc}, ` : ''}{yawDesc} and {pitchDesc}
            </p>
        </div>
    );
};