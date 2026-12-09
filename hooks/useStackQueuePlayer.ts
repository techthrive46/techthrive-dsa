"use client";

import { useCallback, useMemo, useState } from "react";
import {
  STRUCTURES,
  buildStructureFrames,
  randomScript,
  type Operation,
  type StructureKey,
} from "@/lib/stacksQueues";
import { pickQuestions, structureQuestion } from "@/lib/predict";
import { useFramePlayer } from "@/hooks/useFramePlayer";

type UseStackQueuePlayerOptions = {
  structure: StructureKey;
  initialScript?: Operation[];
};

export function useStackQueuePlayer({ structure, initialScript }: UseStackQueuePlayerOptions) {
  const meta = STRUCTURES[structure];
  const [script, setScriptState] = useState<Operation[]>(initialScript ?? meta.defaultScript);
  const frames = useMemo(
    () => buildStructureFrames(structure, script),
    [structure, script],
  );
  const questions = useMemo(() => pickQuestions(frames, structureQuestion), [frames]);
  const player = useFramePlayer(frames, questions);
  const { reset } = player;

  const setScript = useCallback(
    (next: Operation[]) => {
      reset();
      setScriptState(next);
    },
    [reset],
  );

  const randomize = useCallback(() => {
    setScript(randomScript(structure));
  }, [structure, setScript]);

  return {
    ...player,
    script,
    setScript,
    randomize,
  };
}
