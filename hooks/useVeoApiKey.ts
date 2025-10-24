import { useState, useEffect, useCallback } from 'react';

// FIX: Removed conflicting global declaration for `window.aistudio` to resolve redeclaration errors.
// The type is already available globally.

export const useVeoApiKey = () => {
    const [isKeySelected, setIsKeySelected] = useState<boolean>(false);
    const [isChecking, setIsChecking] = useState<boolean>(true);

    const checkKey = useCallback(async () => {
        if (window.aistudio) {
            setIsChecking(true);
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setIsKeySelected(hasKey);
            setIsChecking(false);
        } else {
            setIsChecking(false);
            // In a local dev environment where aistudio is not available,
            // assume a key is present via environment variables.
            setIsKeySelected(true); 
        }
    }, []);

    useEffect(() => {
        checkKey();
    }, [checkKey]);

    const selectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Re-check for the key after the selection dialog is closed
            // to ensure the state is accurate, instead of being optimistic.
            await checkKey();
        } else {
             alert("API key selection is not available in this environment.");
        }
    };
    
    const resetKeySelection = useCallback(() => {
        setIsKeySelected(false);
    }, []);

    return { isKeySelected, isChecking, selectKey, resetKeySelection };
};
