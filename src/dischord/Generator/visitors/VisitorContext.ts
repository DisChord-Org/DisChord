/** The wrapper that keeps the context of a handler for the functions its code calls. */
export function providingContext (provides: boolean | undefined, code: string, extra: string): string {
    return provides ? `await runWithContext({ ...ctx, ${extra} }, async () => {\n${code}\n});` : code;
}
