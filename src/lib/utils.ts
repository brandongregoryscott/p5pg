class Utils {
    static generateId(): string {
        if (typeof crypto !== "undefined" && crypto.randomUUID != null) {
            return crypto.randomUUID();
        }

        return "xxxx-xxxx-xxxx-xxxx".replace(/x/g, () =>
            Math.floor(Math.random() * 16).toString(16)
        );
    }
}

export { Utils };
