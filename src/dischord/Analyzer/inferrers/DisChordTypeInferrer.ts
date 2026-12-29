import { TypeInferrer } from "../../../chord/Analyzer/inferrers/TypeInferrer";
import { SubInferrerClass } from "../../../chord/Analyzer/inferrers/SubInferrer";
import { DisChordNode, DisChordNodeType } from "../../types";
import { MessageInferrer } from "./MessageInferrer";
import { ActionInferrer } from "./ActionInferrer";

/**
 * The type inferrer of DisChord: the one of chord, plus the node shapes of the Discord layer that give
 * a value (`enviar mensaje {...}`). Mirrors `DisChordGenerator`: a new inferrable shape is a `SubInferrer`
 * added to {@link DisChordSubInferrers}.
 */
export class DisChordTypeInferrer extends TypeInferrer<DisChordNodeType, DisChordNode> {
    /**
     * The `SubInferrer`s of the Discord layer.
     * @private
     * @static
     */
    private static readonly DisChordSubInferrers: SubInferrerClass<DisChordNodeType, DisChordNode>[] = [
        MessageInferrer,
        ActionInferrer
    ];

    /**
     * @override
     */
    protected override get subInferrers (): SubInferrerClass<DisChordNodeType, DisChordNode>[] {
        return [ ...DisChordTypeInferrer.DisChordSubInferrers, ...super.subInferrers ];
    }
}
