const RestClient = {

    request: function (method, url, data, onSuccess, onError) {
        $.ajax({
            url: Constants.API_BASE_URL + url,
            type: method,
            contentType: "application/json",
            dataType: "json",
            data: data ? JSON.stringify(data) : undefined,
            beforeSend: function (xhr) {
                const token = Auth.getToken();
                if (token) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                }
            },
            success: function (response) {
                if (onSuccess) onSuccess(response);
            },
            error: function (xhr) {
                RestClient.handleError(xhr, url, onError);
            }
        });
    },
    get: function (url, onSuccess, onError) {
        RestClient.request("GET", url, null, onSuccess, onError);
    },
    post: function (url, data, onSuccess, onError) {
        RestClient.request("POST", url, data, onSuccess, onError);
    },
    put: function (url, data, onSuccess, onError) {
        RestClient.request("PUT", url, data, onSuccess, onError);
    },
    delete: function (url, onSuccess, onError) {
        RestClient.request("DELETE", url, null, onSuccess, onError);
    },
    patch: function (url, data, onSuccess, onError) {
        RestClient.request("PATCH", url, data, onSuccess, onError);
    },

    handleError: function (xhr, url, onError) {
        const message = (xhr.responseJSON && xhr.responseJSON.error)
            || (xhr.status === 0 ? "Cannot reach the server. Is the backend running?" : "Unexpected error (" + xhr.status + ").");
        if (xhr.status === 401 && url !== "auth/login") {
            Auth.clear();
            toastr.warning("Your session has expired. Please log in again.");
            window.location.hash = "#login";
            return;
        }
        // 403 gets one fixed message, but it still goes to onError, so the view can undo
        // what it already changed on screen (for example the role select in the admin view).
        const shown = xhr.status === 403 ? "You do not have permission to do this." : message;
        if (onError) {
            onError(shown, xhr);
        } else {
            toastr.error(shown);
        }
    }

};