export async function triggerAstroDeploy() {
    const hookUrl = process.env.ASTRO_DEPLOY_HOOK;

    // Skip triggering rebuilds during local development unless explicitly desired
    if (!hookUrl || process.env.NODE_ENV !== 'production') {
        return;
    }

    try {
        const res = await fetch(hookUrl, { method: 'POST' });
        if (!res.ok) {
            console.error('Failed to trigger Astro deploy hook:', res.status);
        }
    } catch (error) {
        console.error('Error calling Astro deploy hook:', error);
    }
}
