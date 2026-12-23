// The rock between the places: what the land itself does in the Low Country (low/index.js makes one).
//   static patches()   finer ground it wants (land.js addPatch)      ready(x, z)   everything near built now
//   update(dt, ctx)    streams it in and out round him               hide()        he has left the region
export class Forms { constructor(low) { this.low = low; } static patches() { return []; } register() {} ready() {} hide() {} update() {} }
