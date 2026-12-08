
import json
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor

URL = "http://127.0.0.1:8000/chat"

session_id = "3fdb5c2d-3e63-4d42-acbf-d5949bf227f4"

def send_message(message):
    request = Request(
        URL,
        data=json.dumps({
            "session_id": session_id,
            "message": message,
        }).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(request) as response:
        return response.status

with ThreadPoolExecutor(max_workers=2) as executor:
    future1 = executor.submit(send_message, "What is his college?")
    future2 = executor.submit(send_message, "What is his age?")

    print(future1.result())
    print(future2.result())
