const ConfirmDialog = {
    onConfirm: null,

    // Shows the shared confirmation modal (in index.html). onConfirm runs only when the user clicks the red button.
    show: function (title, message, confirmText, onConfirm) {
        $("#confirmDialogTitle").text(title);
        $("#confirmDialogMessage").text(message);
        $("#confirmDialogButton").text(confirmText);
        ConfirmDialog.onConfirm = onConfirm;
        ConfirmDialog.modal().show();
    },

    modal: function () {
        return bootstrap.Modal.getOrCreateInstance(document.getElementById("confirmDialog"));
    },

    init: function () {
        $("#confirmDialogButton").on("click", function () {
            const action = ConfirmDialog.onConfirm;
            ConfirmDialog.onConfirm = null;
            ConfirmDialog.modal().hide();
            if (action) {
                action();
            }
        });
        // Cancel, Esc or a click outside: forget the action.
        $("#confirmDialog").on("hidden.bs.modal", function () {
            ConfirmDialog.onConfirm = null;
        });
    }
};
