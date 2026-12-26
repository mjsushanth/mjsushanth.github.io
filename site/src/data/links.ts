// The public Fundtrail address goes here. While it is empty the published site
// leaves the Live site and Architecture buttons out, and the local preview uses
// the app running on this machine.
const publicAddress = '';

const fundtrail = publicAddress || (import.meta.env.DEV ? 'http://127.0.0.1:8787' : '');

export const fundtrailLinks = fundtrail
    ? { live: `${fundtrail}/`, architecture: `${fundtrail}/performance/architecture` }
    : null;
