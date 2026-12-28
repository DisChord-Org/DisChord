/**
 * The custom id a declared button or component has when it writes none: its name in lower case, the words set apart
 * by a hyphen (`AbrirTicket` is `abrir-ticket`, `VerFAQ` is `ver-faq`).
 */
export function customIdOf (name: string): string {
    return name
        .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1-$2')
        .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1-$2')
        .replace(/_+/g, '-')
        .toLowerCase();
}
