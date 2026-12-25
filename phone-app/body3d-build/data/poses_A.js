// Poses for the 13 shoulder, chest, arm and wrist moves. How to write one is explained in poses.md.
window.MOVES3D = {

// The wall ends just past the fist, so the front of the shoulder and the contact both show.
wall_press: {
  cam: { yaw: 82, pitch: 7, at: [.1, 1.16, .1], zoom: 1.7 }, side: 'l', t: [2], hold: [.8, 4], back: [1.6],
  k: [
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [.12, -1, .02], fore: [0, 0, 1], palm: [-1, 0, 0], grip: .9 },
      R: { arm: [-.14, -1, -.05], fore: [-.08, -1, .05], palm: [1, 0, 0], grip: .2 } },
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [.12, -1, .05], fore: [0, .02, 1], palm: [-1, 0, 0], grip: 1 },
      R: { arm: [-.14, -1, -.05], fore: [-.08, -1, .05], palm: [1, 0, 0], grip: .2 } },
  ],
  props: [
    { s: 'box', p: [-.14, .9, .37], k: [.82, 1.8, .05], c: '#8fa3e6' },
    { push: [0, 0, 1], from: [.2, 1.2, .15], l: .13 },
  ],
},

// The body leans in a little at the top: that keeps the forearms on the wall while the elbows rise.
wall_slide: {
  cam: { yaw: 112, pitch: 7 }, t: [3], hold: [.6, 2], back: [3],
  k: [
    { at: [0, .86, -.005],
      B: { ft: [.1, .075], arm: [.12, -.2, 1], fore: [.02, 1, .022], palm: [-1, 0, 0], grip: .1 } },
    { at: [0, .858, .038], lean: 2.5, neck: [-4, 0, 0],
      B: { ft: [.1, .075], arm: [.16, .66, .75], fore: [.02, 1, .022], palm: [-1, 0, 0], grip: .1 } },
  ],
  props: [
    { s: 'box', p: [0, 1.1, .347], k: [1.1, 2.2, .05], c: '#8fa3e6' },
  ],
},

band_row: {
  cam: { yaw: 122, pitch: 9 }, t: [2], hold: [.5, 1], back: [3],
  k: [
    { at: [0, .853, 0],
      B: { ft: [.12, .08], arm: [.04, -.35, 1], fore: [-.06, -.28, 1], palm: [-1, 0, 0], grip: .95, scap: [0, 5] } },
    { at: [0, .853, 0],
      B: { ft: [.12, .08], arm: [.18, -1, -.47], fore: [-.05, .1, 1], palm: [-1, 0, 0], grip: .95, scap: [-2, -14] } },
  ],
  props: [
    { s: 'box', p: [0, .9, 1.02], k: [.07, 1.8, .07], c: '#8fa3e6' },
    { tube: [{ on: 'hand.l' }, [.035, 1.2, .985], [-.035, 1.2, .985], { on: 'hand.r' }], r: .007, c: '#ff7a45' },
    { s: 'box', p: [0, 1.2, 1.02], k: [.084, .016, .084], c: '#ff7a45' },
  ],
},

light_raise: {
  cam: { yaw: 84, pitch: 7 }, side: 'l', t: [2], hold: [.5, 1], back: [3],
  k: [
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [.16, -1, .02], fore: [.08, -1, .14], palm: [-1, 0, 0], grip: 1 },
      R: { arm: [-.14, -1, -.05], fore: [-.08, -1, .05], palm: [1, 0, 0], grip: .2 } },
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [.5, -.02, .87], fore: [.45, 0, .89], palm: [-.87, 0, .5], grip: 1 },
      R: { arm: [-.14, -1, -.05], fore: [-.08, -1, .05], palm: [1, 0, 0], grip: .2 } },
  ],
  props: [
    { s: 'cyl', on: 'hand.l', rot: [0, 0, 99], k: [.022, .13, .022], c: '#26327a' },
    { s: 'cyl', on: 'hand.l', at: [.329, .799, .061], rot: [0, 0, 99], k: [.06, .04, .06], c: '#26327a' },
    { s: 'cyl', on: 'hand.l', at: [.207, .781, .067], rot: [0, 0, 99], k: [.06, .04, .06], c: '#26327a' },
  ],
},

// The body turns as one stiff line about the balls of the feet.
push_up_incline: {
  cam: { yaw: 80, pitch: 8, zoom: .95 }, t: [3], hold: [.6, .4], back: [1.6],
  k: [
    { at: [0, .774, -.464], lean: 32, neck: [-8, 0, 0],
      B: { ft: [.09, -.8], heel: 20, hat: [.26, .775, .09], palm: [0, -1, 0], hand: [-.12, 0, 1], elb: [.7, -.1, -.8], grip: .05 } },
    { at: [0, .667, -.286], lean: 45.5, neck: [-10, 0, 0],
      B: { ft: [.09, -.8], heel: 33.5, hat: [.26, .775, .09], palm: [0, -1, 0], hand: [-.12, 0, 1], elb: [.7, -.1, -.8], grip: .05 } },
  ],
  props: [
    { s: 'box', p: [0, .375, .3], k: [1, .75, .46], c: '#8fa3e6' },
  ],
},

// Left forearm stays put on the frame, the body steps past it. The frame is see-through so the arm stays in view.
doorway_stretch: {
  cam: { yaw: -35, pitch: 8 }, side: 'l', t: [2.6], hold: [.6, 4], back: [2.4],
  k: [
    { at: [0, .834, -.04],
      L: { ft: [.13, .27], arm: [1, -.24, .16], fore: [.02, 1, 0], palm: [0, 0, 1], wr: 14, grip: 0 },
      R: { ft: [-.12, -.06], arm: [-.14, -1, 0], fore: [-.08, -1, .15], palm: [1, 0, 0], grip: .2 } },
    { at: [.02, .835, .12],
      L: { ft: [.13, .27], arm: [1, -.24, -.45], fore: [.02, 1, 0], palm: [0, 0, 1], wr: 14, grip: 0 },
      R: { ft: [-.12, -.06], heel: 14, arm: [-.14, -1, 0], fore: [-.08, -1, .15], palm: [1, 0, 0], grip: .2 } },
  ],
  props: [
    { s: 'box', p: [.47, 1.05, .062], k: [.13, 2.1, .1], c: '#8fa3e6', a: .4 },
    { s: 'box', p: [-.47, 1.05, .062], k: [.13, 2.1, .1], c: '#8fa3e6', a: .4 },
    { s: 'box', p: [0, 2.15, .062], k: [1.07, .1, .1], c: '#8fa3e6', a: .4 },
  ],
},

// The right hand cups the left upper arm from below, just above the elbow, and stays there.
cross_body: {
  cam: { yaw: 66, pitch: 14 }, deep: .1, side: 'l', t: [2.4], hold: [.6, 4], back: [2.2],
  k: [
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [-.3, -.34, .9], fore: [-1, .02, .45], palm: [0, -.3, -1], grip: .15, scap: [0, 6] },
      R: { hat: [.105, 1.24, .27], elb: [-.5, -1, 0], palm: [-.5, .2, -.85], hand: [.55, .75, -.15], grip: .45 } },
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [-.78, -.24, .58], fore: [-1, 0, 0], palm: [0, -.3, -1], grip: .15, scap: [0, 8] },
      R: { hat: [-.015, 1.27, .235], elb: [-.5, -1, 0], palm: [-.25, .1, -1], hand: [.65, .72, -.1], grip: .45 } },
  ],
},

// Both forearms turn by the same angle, so the grip width on the stick never changes.
// The stick is three pieces: between the hands, and a stub past each hand.
stick_turnout: {
  cam: { yaw: 24, pitch: 24 }, side: 'l', t: [3], hold: [.6, 3], back: [3],
  k: [
    { at: [0, .86, 0],
      B: { ft: [.1, .08], arm: [.1, -1, .06], fore: [0, 0, 1], palm: [0, 1, 0], grip: .95 } },
    { at: [0, .86, 0],
      B: { ft: [.1, .08], arm: [.1, -1, .06], palm: [0, 1, 0], grip: .95 },
      L: { fore: [.64, 0, .77] },
      R: { fore: [.64, 0, .77] } },
  ],
  props: [
    { tube: [{ on: 'hand.l' }, { on: 'hand.r' }], r: .012, c: '#a8772e' },
    { s: 'cyl', on: 'hand.l', flat: 1, rot: [0, 0, 90], k: [.024, .14, .024], c: '#a8772e' },
    { s: 'cyl', on: 'hand.r', flat: 1, rot: [0, 0, 90], k: [.024, .3, .024], c: '#a8772e' },
  ],
},

// Seen from behind: the muscles that work are on the back of the shoulder.
band_turnout: {
  cam: { yaw: 145, pitch: 20 }, t: [2], hold: [.5, 1], back: [3],
  k: [
    { at: [0, .86, 0],
      B: { ft: [.1, .08], arm: [.1, -1, .06], fore: [-.12, .02, 1], palm: [0, 1, 0], grip: .9 } },
    { at: [0, .86, 0],
      B: { ft: [.1, .08], arm: [.1, -1, .06], fore: [.72, .02, .72], palm: [0, 1, 0], grip: .9, scap: [0, -8] } },
  ],
  props: [
    { tube: [{ on: 'hand.l' }, { on: 'hand.r' }], r: .009, c: '#ff7a45' },
  ],
},

overhead_press: {
  cam: { yaw: 48, pitch: 6 }, side: 'l', t: [2], hold: [.5, 1], back: [3],
  k: [
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [.4, -1, .36], elb: [1, 0, .1], fore: [-.05, 1, .18], palm: [-1, 0, .4], grip: 1 },
      R: { arm: [-.14, -1, 0], fore: [-.08, -1, .15], palm: [1, 0, 0], grip: .2 } },
    { at: [0, .86, 0],
      B: { ft: [.1, .08] },
      L: { arm: [.15, 1, .08], elb: [1, 0, .1], fore: [.02, 1, .02], palm: [-1, 0, .4], grip: 1 },
      R: { arm: [-.14, -1, 0], fore: [-.08, -1, .15], palm: [1, 0, 0], grip: .2 } },
  ],
  props: [
    { s: 'cyl', on: 'hand.l', rot: [0, 0, 99], k: [.022, .13, .022], c: '#26327a' },
    { s: 'cyl', on: 'hand.l', at: [.329, .799, .061], rot: [0, 0, 99], k: [.06, .04, .06], c: '#26327a' },
    { s: 'cyl', on: 'hand.l', at: [.207, .781, .067], rot: [0, 0, 99], k: [.06, .04, .06], c: '#26327a' },
  ],
},

// Sits beside a side table on the left; the table ends at the wrist.
// Feet are pinned, so the seat height (.384) is matched to pelvis .53 instead of using rest.
wrist_hold: {
  cam: { yaw: 42, pitch: 18, at: 'hand.l', zoom: 2.3 }, side: 'l', t: [2], hold: [.8, 4], back: [1.6],
  k: [
    { at: [0, .53, -.05], lean: 6, back: [8, 0, 6], neck: [10, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.22, -1, .08], fore: [-.02, -.08, 1], palm: [0, -1, 0], wr: 4, grip: .15 },
      R: { hat: [.1, .785, .36], elb: [-.6, -.6, -.3], palm: [0, -1, 0], hand: [.9, -.1, .3], grip: .1 } },
    { at: [0, .53, -.05], lean: 6, back: [8, 0, 6], neck: [10, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.22, -1, .08], fore: [-.02, -.08, 1], palm: [0, -1, 0], wr: 8, grip: .15 },
      R: { hat: [.1, .785, .36], elb: [-.6, -.6, -.3], palm: [0, -1, 0], hand: [.9, -.1, .3], grip: .1 } },
  ],
  props: [
    { s: 'box', p: [0, .192, -.2], k: [.44, .384, .44], c: '#b9c6f5', soft: [0, 1, 0] },
    { s: 'box', p: [.365, .7, .055], k: [.39, .04, .47], c: '#8fa3e6' },
    { s: 'box', p: [.2, .34, -.15], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'box', p: [.2, .34, .26], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'box', p: [.53, .34, -.15], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'box', p: [.53, .34, .26], k: [.035, .68, .035], c: '#8fa3e6' },
    { push: [0, 1, 0], from: [.21, .55, .35], l: .1 },
  ],
},

// Down with help, up with help, helping hand to the right thigh, down alone; then the helping hand comes back.
wrist_lower: {
  cam: { yaw: 42, pitch: 18, at: 'hand.l', zoom: 2.3 }, side: 'l', loop: 'round', t: [1.8, .8, 3], hold: [.4, .3, .4, .4], back: [.9],
  k: [
    { at: [0, .53, -.05], lean: 6, back: [8, 0, 6], neck: [10, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.22, -1, .08], fore: [-.02, -.08, 1], palm: [0, -1, 0], wr: -26, grip: 1 },
      R: { hat: [.05, .652, .325], elb: [-.6, -.6, -.3], palm: [0, 1, 0], hand: [.9, -.3, .25], grip: .2 } },
    { at: [0, .53, -.05], lean: 6, back: [8, 0, 6], neck: [10, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.22, -1, .08], fore: [-.02, -.08, 1], palm: [0, -1, 0], wr: 35, grip: 1 },
      R: { hat: [.05, .717, .36], elb: [-.6, -.6, -.3], palm: [0, 1, 0], hand: [.9, -.15, .3], grip: .2 } },
    { at: [0, .53, -.05], lean: 6, back: [8, 0, 6], neck: [10, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.22, -1, .08], fore: [-.02, -.08, 1], palm: [0, -1, 0], wr: 35, grip: 1 },
      R: { hat: [-.095, .567, .24], elb: [-.6, -.6, -.3], palm: [.25, 1, 0], hand: [.2, -.12, 1], grip: .2 } },
    { at: [0, .53, -.05], lean: 6, back: [8, 0, 6], neck: [10, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.22, -1, .08], fore: [-.02, -.08, 1], palm: [0, -1, 0], wr: -26, grip: 1 },
      R: { hat: [-.095, .567, .24], elb: [-.6, -.6, -.3], palm: [.25, 1, 0], hand: [.2, -.12, 1], grip: .2 } },
  ],
  props: [
    { s: 'box', p: [0, .192, -.2], k: [.44, .384, .44], c: '#b9c6f5', soft: [0, 1, 0] },
    { s: 'box', p: [.365, .7, .055], k: [.39, .04, .47], c: '#8fa3e6' },
    { s: 'box', p: [.2, .34, -.15], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'box', p: [.2, .34, .26], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'box', p: [.53, .34, -.15], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'box', p: [.53, .34, .26], k: [.035, .68, .035], c: '#8fa3e6' },
    { s: 'cyl', on: 'hand.l', rot: [0, 0, 99], k: [.022, .13, .022], c: '#26327a' },
    { s: 'cyl', on: 'hand.l', at: [.329, .799, .061], rot: [0, 0, 99], k: [.06, .04, .06], c: '#26327a' },
    { s: 'cyl', on: 'hand.l', at: [.207, .781, .067], rot: [0, 0, 99], k: [.06, .04, .06], c: '#26327a' },
  ],
},

// Right thumb lies on top of the forearm just past the elbow, fingers along its inner side.
// Only the left hand moves: open, then a loose fist.
forearm_press: {
  cam: { yaw: 34, pitch: 24, at: 'rad.l', zoom: 2.2 }, side: 'l', t: [2], hold: [.4, .4], back: [2],
  k: [
    { at: [0, .53, -.05], lean: 8, back: [10, 0, 4], neck: [14, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.2, -1, .5], fore: [-.02, -.1, 1], palm: [0, -1, 0], wr: 13, grip: 0 },
      R: { hat: [.125, .793, .205], elb: [-.6, -.6, -.3], palm: [.5, -.85, -.3], hand: [.55, .1, .83], grip: .33 } },
    { at: [0, .53, -.05], lean: 8, back: [10, 0, 4], neck: [14, 0, 0],
      B: { ft: [.12, .46] },
      L: { arm: [.2, -1, .5], fore: [-.02, -.1, 1], palm: [0, -1, 0], wr: 39, grip: .7 },
      R: { hat: [.125, .793, .205], elb: [-.6, -.6, -.3], palm: [.5, -.85, -.3], hand: [.55, .1, .83], grip: .33 } },
  ],
  props: [
    { s: 'box', p: [0, .192, -.2], k: [.44, .384, .44], c: '#b9c6f5', soft: [0, 1, 0] },
    { s: 'box', p: [.06, .725, .38], k: [.74, .04, .5], c: '#8fa3e6' },
    { s: 'box', p: [-.29, .352, .16], k: [.035, .7, .035], c: '#8fa3e6' },
    { s: 'box', p: [-.29, .352, .6], k: [.035, .7, .035], c: '#8fa3e6' },
    { s: 'box', p: [.41, .352, .16], k: [.035, .7, .035], c: '#8fa3e6' },
    { s: 'box', p: [.41, .352, .6], k: [.035, .7, .035], c: '#8fa3e6' },
  ],
},
};
