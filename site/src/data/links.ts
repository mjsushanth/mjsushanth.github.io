// The public Fundtrail address. If it is emptied, the published site leaves the
// Fundtrail buttons out and the local preview uses the app on this machine.
const publicAddress = 'https://fundtrail.fyi';

const fundtrail = publicAddress || (import.meta.env.DEV ? 'http://127.0.0.1:8787' : '');

export const fundtrailLinks = fundtrail
    ? { live: `${fundtrail}/`, architecture: `${fundtrail}/performance/architecture`, model: `${fundtrail}/change` }
    : null;
