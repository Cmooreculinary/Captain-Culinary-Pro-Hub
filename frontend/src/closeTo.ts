/** Where the cook screen's close button goes. A page opened directly has nothing behind it, so it goes to the recipes. */
export function closeTo(locationKey: string): -1 | "/discover" {
  return locationKey === "default" ? "/discover" : -1;
}
