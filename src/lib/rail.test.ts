import { describe, expect, it } from "vitest";
import { STOPS, bubbleText, defaultStop, nextStop, pointsToNext, railPosition, stopState } from "./rail";

const stopAt = (at: number) => STOPS.find((stop) => stop.at === at)!;

describe("nextStop", () => {
  it("is the first stop above the points", () => {
    expect(nextStop(52)?.at).toBe(100);
  });

  it("moves on when a stop is reached exactly", () => {
    expect(nextStop(100)?.at).toBe(150);
  });

  it("is undefined at the end of the rail", () => {
    expect(nextStop(400)).toBeUndefined();
  });
});

describe("STOPS", () => {
  it("gives every stop all its texts", () => {
    for (const stop of STOPS) {
      for (const text of [stop.label, stop.title, stop.description, stop.valid, stop.where, stop.how]) {
        expect(text.trim(), `stop ${stop.at}`).not.toBe("");
      }
    }
  });
});

describe("stopState", () => {
  it("opens stops at or below the points", () => {
    expect(stopState(stopAt(50), 50)).toBe("open");
  });

  it("marks only the nearest unreached stop as next", () => {
    expect(stopState(stopAt(100), 52)).toBe("next");
    expect(stopState(stopAt(150), 52)).toBe("locked");
  });
});

describe("STOPS", () => {
  it("matches the stop types in docs/program-rules.md", () => {
    expect(STOPS.map((stop) => [stop.at, stop.type])).toEqual([
      [50, "direct"],
      [100, "prize_choice"],
      [150, "code_once"],
      [200, "prize_choice"],
      [250, "direct"],
      [300, "prize_choice"],
      [350, "direct"],
      [400, "prize_choice"],
    ]);
  });
});

describe("pointsToNext", () => {
  it("counts the points left to the next stop", () => {
    expect(pointsToNext(52)).toBe(48);
  });

  it("is zero at the end of the rail", () => {
    expect(pointsToNext(450)).toBe(0);
  });
});

describe("railPosition", () => {
  it("maps points onto the rail", () => {
    expect(railPosition(100)).toBe(25);
  });

  it("stays on the rail for out-of-range points", () => {
    expect(railPosition(-5)).toBe(0);
    expect(railPosition(500)).toBe(100);
  });
});

describe("defaultStop", () => {
  it("is the last stop reached", () => {
    expect(defaultStop(260)).toBe(250);
    expect(defaultStop(400)).toBe(400);
  });

  it("is 50 when no stop is reached yet", () => {
    expect(defaultStop(0)).toBe(50);
    expect(defaultStop(49)).toBe(50);
  });
});

describe("bubbleText", () => {
  it("counts the points to the next stop", () => {
    expect(bubbleText(52)).toBe("Veel 48 p järgmise peatuseni!");
  });

  it("says the lap is done at 400", () => {
    expect(bubbleText(400)).toBe("Ring läbitud! Teekond algab otsast.");
  });
});
