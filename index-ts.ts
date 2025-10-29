import {
  createWalletClient,
  createPublicClient,
  custom,
  defineChain,
  parseEther,
  formatEther,
  WalletClient,
  PublicClient,
  Chain,
  Address,
} from "viem";
import "viem/window";
import { contractAddress, abi } from "./constants-ts";

console.log("H!!!!");

// Define DOM elements with proper typing
const connectButton = document.querySelector(
  "#connectButton"
) as HTMLButtonElement;
const fundButton = document.querySelector("#fundButton") as HTMLButtonElement;
const balanceButton = document.querySelector(
  "#balanceButton"
) as HTMLButtonElement;
const withdrawButton = document.querySelector(
  "#withdrawButton"
) as HTMLButtonElement;
const ethAmountInput = document.querySelector("#ethAmount") as HTMLInputElement;

// Client variables with proper typing
let walletClient: WalletClient | undefined;
let publicClient: PublicClient | undefined;

async function connect(): Promise<void> {
  if (typeof window.ethereum !== "undefined") {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });

    await walletClient.requestAddresses();

    if (connectButton) {
      connectButton.innerHTML = "Connected";
    }
  } else {
    if (connectButton) {
      connectButton.innerHTML = "Please install Metamask";
    }
  }
}

async function getCurrentChain(client: WalletClient): Promise<Chain> {
  const chainId = await client.getChainId();

  const currentChain = defineChain({
    id: chainId,
    name: "Custom Chain",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: {
      default: {
        http: ["http://localhost:8545"],
      },
    },
  });

  return currentChain;
}

async function fund(): Promise<void> {
  const ethAmount = ethAmountInput.value;

  if (typeof window.ethereum !== "undefined" && ethAmount) {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });

    const [connectedAccount] = await walletClient.requestAddresses();
    const currentChain = await getCurrentChain(walletClient);

    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });

    const { request } = await publicClient.simulateContract({
      address: contractAddress as Address,
      abi,
      functionName: "fund",
      account: connectedAccount,
      chain: currentChain,
      value: parseEther(ethAmount),
    });

    await walletClient.writeContract(request);
  }
}

async function withdraw(): Promise<void> {
  if (typeof window.ethereum !== "undefined") {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });

    const [connectedAccount] = await walletClient.requestAddresses();
    const currentChain = await getCurrentChain(walletClient);

    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });

    const { request } = await publicClient.simulateContract({
      address: contractAddress as Address,
      abi,
      functionName: "withdraw",
      account: connectedAccount,
      chain: currentChain,
    });

    const hash = await walletClient.writeContract(request);
    console.log(hash);

    // Optional: Wait for transaction receipt
    if (publicClient) {
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      console.log("Withdraw completed:", receipt);
    }
  }
}

async function getBalance(): Promise<void> {
  if (typeof window.ethereum !== "undefined") {
    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });

    const balance = await publicClient.getBalance({
      address: contractAddress as Address,
    });

    if (balanceButton) {
      balanceButton.innerHTML = `Current Balance ${formatEther(balance)}`;
    }
  }
}

// Add event listeners with null checks
connectButton.addEventListener("click", connect);
balanceButton.addEventListener("click", getBalance);
withdrawButton.addEventListener("click", withdraw);
fundButton.addEventListener("click", fund);
