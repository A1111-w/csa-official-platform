// All distances below are CSS pixels in the fixed hero frame. The CPU
// renderer, the hit test and the light shader share this projection.
export const inclination = .41
export const ringOpening = .29
export const polarRatio = .946

export function projectPlanet(width: number, height: number) {
  const mobile = width <= 720
  return {
    width, height, mobile,
    x: width * (mobile ? .686 : .726),
    y: height * (mobile ? .194 : .36),
    radius: mobile ? Math.min(width * .125, height * .088) : Math.min(width * .083, height * .133, 111),
  }
}

export type Projection = ReturnType<typeof projectPlanet>

// The sun is a fixed feature of the sunrise panorama. Match object-fit:
// cover, including the 10 percentage point day offset and the phone mask.
export function projectSun(view: Projection, framing: number) {
  const { width, height, mobile } = view
  const crop = mobile ? height * .49 : height
  const scale = Math.max(width / 1672, crop / 941)
  return {
    x: (width - 1672 * scale) * (mobile ? .82 : .5) + 1393 * scale,
    y: (crop - 941 * scale) * (framing + .1) + 538 * scale,
    radius: 42 * scale,
    crop,
  }
}
