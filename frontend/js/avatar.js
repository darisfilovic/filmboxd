const Avatar = {
    // The same user name always gets the same colour, so users are easy to recognise.
    color: function (name) {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = (hash * 31 + name.charCodeAt(i)) % 360;
        }
        return "hsl(" + hash + ", 45%, 40%)";
    },

    // Returns a round avatar with the first letter of the name. size: "sm" (32px) or "lg" (64px).
    create: function (name, size) {
        const safeName = name || "?";
        return $("<span>").addClass("fb-avatar fb-avatar-" + size)
            .css("background-color", Avatar.color(safeName))
            .attr("aria-hidden", "true")
            .text(safeName.charAt(0).toUpperCase());
    }
};
