/** Path to an officer's profile. Identity numbers can contain '#' (e.g. Telangana's 01TG120#07), which would otherwise start a URL fragment. */
export const officerPath = (id: string): string => `/officer/${encodeURIComponent(id)}`;
