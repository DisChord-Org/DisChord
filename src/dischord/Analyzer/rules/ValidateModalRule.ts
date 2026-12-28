import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { TokenType } from "../../../chord/model/types";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, ModalDeclarationNode } from "../../types";
import { ModalFieldSchema, ModalSchema } from "../../tables/schemas";
import { assertLiteralRange } from "../utils/assertLiteralRange";

/** A declared `modal` has a title and from 1 to 5 fields, each one a block with its label. */
export class ValidateModalRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private static readonly MaxFields = 5;

    private readonly validator = this.createBDOValidator();

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
            if (current.type !== DisChordTokenType.CREAR_MODAL) return;

            const { body } = current as ModalDeclarationNode;
            this.validator.validate(body, ModalSchema);

            const fields = body.blocks['campos'];
            if (fields.type !== TokenType.BDO) this.fail(`'campos' es un bloque con un campo por nombre: campos { razon { etiqueta "Motivo" } }`, fields.location);

            const entries = Object.entries((fields as DisChordODBNode).blocks);
            if (entries.length === 0 || entries.length > ValidateModalRule.MaxFields) this.fail(`Un modal tiene de 1 a ${ValidateModalRule.MaxFields} campos, este tiene ${entries.length}.`, fields.location);

            entries.forEach(([ name, field ]) => {
                if (field.type !== TokenType.BDO) this.fail(`El campo '${name}' es un bloque: ${name} { etiqueta "..." }`, field.location);

                this.validator.validate(field as DisChordODBNode, ModalFieldSchema);

                assertLiteralRange(field as DisChordODBNode, (message, at) => this.fail(message, at.location));
            });
        });
    }
}
