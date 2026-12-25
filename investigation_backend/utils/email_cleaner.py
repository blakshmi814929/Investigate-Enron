import re


def clean_email_body(body):
    if not body:
        return ""

    body = str(body)

    # Remove unsubscribe messages
    body = re.sub(
        r"(?im)^.*you are receiving this mail because.*$",
        "",
        body
    )

    body = re.sub(
        r"(?im)^.*to unsubscribe.*$",
        "",
        body
    )

    # Remove separator lines
    body = re.sub(r"(?m)^={5,}.*$", "", body)

    # Remove excessive blank lines
    body = re.sub(r"\n{3,}", "\n\n", body)

    # Remove excessive spaces
    body = re.sub(r"[ \t]{2,}", " ", body)

    return body.strip()