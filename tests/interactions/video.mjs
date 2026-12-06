// Record play() calls instead of relying on playback: the test browser may not decode MP4.
const recordPlay = () => {
    window.__played = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
        window.__played.push(this.getAttribute("aria-label"));
        return play.call(this);
    };
};

async function setup(tab, origin, page) {
    await tab.addInitScript(recordPlay);
    await tab.goto(origin + page, { waitUntil: "load" });
    return tab.evaluate(() => ({
        played: window.__played,
        attribute: document.querySelector("#video-motion-safe-preview video").hasAttribute("autoplay"),
    }));
}

const name = "Animated gradient that plays when motion is allowed";
const page = "/docs/components/video/";

export default [
    {
        name: "motion-safe autoplay plays without a reduced-motion preference",
        page,
        context: { reducedMotion: "no-preference" },
        async run(tab, assert, origin) {
            const result = await setup(tab, origin, page);
            assert.equal(result.attribute, false, "no native autoplay attribute");
            assert.equal(result.played.filter((label) => label === name).length, 1, "play() called once");
        },
    },
    {
        name: "motion-safe autoplay stays still with reduced motion",
        page,
        context: { reducedMotion: "reduce" },
        async run(tab, assert, origin) {
            const result = await setup(tab, origin, page);
            assert.equal(result.played.length, 0, "play() not called");
        },
    },
];
