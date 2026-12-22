import bern from './bern.svg?raw'

// One drawing of Bern serves every hour. Its colours come from the data-hour of the element around it (scene.css).
export const scene = bern.slice(bern.indexOf('<g '), bern.lastIndexOf('</svg>'))
