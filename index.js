import { createWalletClient, custom } from "https://esm.sh/viem";

const connectButton = document.querySelector("#connectButton");

let walletClient;

async function connect() {
  if (typeof window.ethereum !== "undefined") {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });

    const addresses = await walletClient.requestAddresses();
    console.log(addresses);
    connectButton.innerHTML = "Connected";
  } else {
    connectButton.innerHTML = "Please install Metamask";
  }
}

connectButton.addEventListener("click", connect);
