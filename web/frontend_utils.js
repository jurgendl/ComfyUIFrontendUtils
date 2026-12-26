
import { app } from "../../scripts/app.js";

app.registerExtension({
    name: "ComfyUIFrontendUtils",

    async beforeRegisterNodeDef(nodeType, nodeData) {

        if (nodeData.name !== "DynamicTextConcat") return;

        const originalCreated = nodeType.prototype.onNodeCreated;
        const originalConfigure = nodeType.prototype.onConfigure;
        const originalExecuted = nodeType.prototype.onExecuted;


        // Dynamically adjust input sockets.
        nodeType.prototype.updateDynamicInputs = function () {

            const countWidget = this.widgets?.find(
                widget => widget.name === "count"
            );

            if (!countWidget) return;

            const count = Math.max(
                2,
                Math.min(10, Math.trunc(Number(countWidget.value)) || 2)
            );

            // Add missing inputs.
            for (let i = 1; i <= count; i++) {

                const name = `any_${i}`;

                if (!this.inputs?.some(input => input.name === name)) {
                    this.addInput(name, "*");
                }
            }

            // Remove inputs exceeding the selected count.
            for (let i = (this.inputs?.length ?? 0) - 1; i >= 0; i--) {

                const match = this.inputs[i].name.match(/^any_(\d+)$/);

                if (match && Number(match[1]) > count) {
                    this.removeInput(i);
                }
            }

            this.setDirtyCanvas(true, true);
        };


        // Create node and preview textarea.
        nodeType.prototype.onNodeCreated = function () {

            const result = originalCreated?.apply(this, arguments);

            // -------------------------------------------------
            // Count widget callback
            // -------------------------------------------------

            const countWidget = this.widgets?.find(
                widget => widget.name === "count"
            );

            if (countWidget) {

                const originalCallback = countWidget.callback;
                const node = this;

                countWidget.callback = function (value) {

                    originalCallback?.apply(this, arguments);

                    node.updateDynamicInputs();
                };
            }


			// -------------------------------------------------
			// Separator input: fixed height, scrollable
			// -------------------------------------------------

			const separatorWidget = this.widgets?.find(
				widget => widget.name === "separator"
			);

			// The node layout must know the height, not only the CSS,
			// otherwise it reserves more or less room than is drawn.
			if (separatorWidget?.inputEl) {
				separatorWidget.options.getMinHeight = () => 60;
				separatorWidget.options.getMaxHeight = () => 60;

				Object.assign(separatorWidget.inputEl.style, {
					resize: "none",
					overflowY: "auto",
					overflowX: "auto",
					boxSizing: "border-box",
				});
			}

            // -------------------------------------------------
            // Output preview textarea
            // -------------------------------------------------

            const textarea = document.createElement("textarea");

            textarea.value = "";
            textarea.placeholder = "Concatenated output appears here...";
            textarea.spellcheck = false;

            Object.assign(textarea.style, {
                width: "100%",
                height: "100%",
                minWidth: "100px",
                resize: "none",
                boxSizing: "border-box",
                padding: "8px",
                border: "1px solid #555",
                borderRadius: "5px",
                background: "#222",
                color: "#ddd",
                fontFamily: "monospace",
                fontSize: "12px",
                lineHeight: "1.4",
                outline: "none",
                overflow: "auto",
            });

            // Register DOM widget.
            const preview = this.addDOMWidget(
                "output_preview",
                "customtext",
                textarea,
                {
                    serialize: false,
                    hideOnZoom: false,
                    // No maximum: the preview fills the rest of the node.
                    getMinHeight: () => 100,
                }
            );

            preview.element = textarea;

            this._concatPreviewWidget = preview;

            this.updateDynamicInputs();

            return result;
        };


        // -----------------------------------------------------
        // Restore dynamic inputs when loading workflows
        // -----------------------------------------------------

        nodeType.prototype.onConfigure = function () {

            const result = originalConfigure?.apply(this, arguments);

            this.updateDynamicInputs();

            return result;
        };


        // -----------------------------------------------------
        // Update preview after execution
        // -----------------------------------------------------

        nodeType.prototype.onExecuted = function (message) {

            const result = originalExecuted?.apply(this, arguments);

            const textarea = this._concatPreviewWidget?.element;

            if (textarea && message?.text !== undefined) {

                const value = Array.isArray(message.text)
                    ? message.text[0]
                    : message.text;

                textarea.value = String(value ?? "");

                this.setDirtyCanvas(true, true);
            }

            return result;
        };
    },
});
