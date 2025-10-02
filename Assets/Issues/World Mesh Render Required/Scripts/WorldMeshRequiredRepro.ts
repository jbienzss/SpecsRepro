@component
export class WorldMeshRequiredRepro extends BaseScriptComponent {
    /* #region [Input Properties] */
    /**
     * Required input objects for the acoustic simulation
     */
    @ui.group_start('Simulation Inputs')
    @input
    @hint("Provides world mesh raycasting capabilities")
    deviceTracking: DeviceTracking;
    @ui.group_end

    @ui.group_start('UI Controls')
    @input
    @hint("Log text control")
    logText: Text = null;
    @ui.group_end

    /* #endregion [Input Properties] */

    private log(message: string) {
        print(message);
        this.logText.text = message;
    }

    public fireRays() {
        let hitCount = 0;
        let totalRaycasts = 0;
        const maxSampleDistance = 4000;

        const transform = this.getTransform();
        const origin = transform.getWorldPosition();

        const dirs: vec3[] = [
            transform.left,
            transform.right,
            transform.up,
            transform.down,
            transform.forward,
            transform.back
        ];

        for (let i = 0; i < dirs.length; i++) {

            const d = dirs[i];
            // Calculate ray endpoint: origin + direction * maxDistance
            const to = origin.add(d.uniformScale(maxSampleDistance));

            // Cast ray into world mesh
            print(`Casting ray from ${origin} to ${to}`);
            const hits = this.deviceTracking.raycastWorldMesh(origin, to);
            totalRaycasts++;

            if (hits && hits.length > 0) {
                hitCount++;

                // Log first few hits for debugging purposes
                if (hitCount <= 5) {
                    const hit = hits[0];
                    this.log(`  Hit ${hitCount}: pos(${(hit.position as vec3).x.toFixed(2)}, ${(hit.position as vec3).y.toFixed(2)}, ${(hit.position as vec3).z.toFixed(2)}) dist=${origin.distance(hit.position as vec3).toFixed(2)}cm`);
                }
            } else if (totalRaycasts <= 5) {
                // Log first few misses for debugging
                this.log(`  Miss ${totalRaycasts}: direction=(${d.x.toFixed(3)}, ${d.y.toFixed(3)}, ${d.z.toFixed(3)})`);
            }
        }

        this.log(`Mesh sampling complete: ${hitCount}/${totalRaycasts} rays hit geometry (${(hitCount / totalRaycasts * 100).toFixed(1)}%)`);
    }
}
