chrome.runtime.onMessage.addListener(
  (message, _sender, sendResponse) => {
    if (message.type !== "PREDICT") {
      return;
    }

    fetch("http://127.0.0.1:43127/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        image: message.image,
        pattern: message.pattern
      })
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        return response.json();
      })
      .then((data) => {
        sendResponse(data);
      })
      .catch((error) => {
        sendResponse({
          error: error.message
        });
      });

    return true;
  }
);
