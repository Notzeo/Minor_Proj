function computeAccuracy(user, ref) {
    let totalAccuracy = 0;
    let count = 0;

    for (let i = 0; i < user.length; i++) {
        const ux = user[i].x;
        const uy = user[i].y;

        const rx = ref[i].x;
        const ry = ref[i].y;

        // Euclidean error
        const dist = Math.sqrt((ux - rx)**2 + (uy - ry)**2);

        // Convert to 0–100 accuracy
        const acc = Math.max(0, 100 - dist / 4); // adjustable tolerance

        totalAccuracy += acc;
        count++;
    }

    return Math.round(totalAccuracy / count);
}
