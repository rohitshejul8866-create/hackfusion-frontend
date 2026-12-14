const particles = [
  [-55, -40], [-30, -54], [-8, -60], [24, -55], [50, -34],
  [60, -3], [46, 35], [20, 49], [-12, 54], [-42, 36], [-60, 2],
];

export function createHeroCreepers(react, { jsx, jsxs }) {
  function Creeper({ side }) {
    const [bursting, setBursting] = react.useState(false);

    return jsxs("button", {
      type: "button",
      className: `event-hero-creeper event-hero-creeper--${side}`,
      "aria-label": `Play ${side} Creeper burst`,
      "data-bursting": bursting,
      onPointerEnter: (event) => {
        if (event.pointerType === "mouse") setBursting(true);
      },
      onClick: () => setBursting(true),
      children: [
        jsx("span", {
          className: "event-hero-creeper-art",
          onAnimationEnd: () => setBursting(false),
          children: jsx("img", {
            src: "/assets/hero-creeper.png", alt: "", width: 150, height: 314, draggable: false,
          }),
        }),
        jsx("span", {
          className: "event-hero-creeper-pixels",
          "aria-hidden": true,
          children: bursting && particles.map(([x, y], index) => jsx("span", {
            className: "event-hero-creeper-pixel",
            style: {
              "--pixel-x": x,
              "--pixel-y": y,
              "--pixel-turn": `${index * 29}deg`,
            },
          }, index)),
        }),
      ],
    });
  }

  return function HeroCreepers() {
    return jsxs("div", {
      className: "event-hero-creepers",
      children: [jsx(Creeper, { side: "left" }), jsx(Creeper, { side: "right" })],
    });
  };
}
