// Both browsers and React Native provide timers, but the ES library types do not declare them.
declare function setInterval(handler: () => void, ms: number): number;
declare function clearInterval(id: number | undefined): void;
