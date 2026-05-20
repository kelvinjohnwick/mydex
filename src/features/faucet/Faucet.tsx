import { useState } from 'react';
import { useFaucet } from './useFaucet';
import faucetAbi from '../../contracts/abis/faucet/Faucet.sol/Faucet.json';
import { useAccount } from 'wagmi';

type FaucetProps = {
  faucetAddress: string;
  tokenA?: string;
  tokenB?: string;
};

export default function Faucet({ faucetAddress, tokenA = '', tokenB = '' }: FaucetProps) {
  const [token, setToken] = useState('');
  const { request, requestBoth, txStatus } = useFaucet(
    faucetAddress,
    faucetAbi.abi
  );
  const { isConnected } = useAccount();

  const inputStyle = {
    background: 'var(--color-surface, #0a0a1a)',
    color: 'var(--color-text-primary, #e0ffe0)',
    border: '1px solid var(--color-border, #003322)',
    borderRadius: '4px',
    padding: '8px 12px',
    width: '100%'
  };

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
      } catch (error) {
        console.error('Connect wallet failed', error);
      }
    }
  };

  return (
    <div className="p-6 bg-white rounded shadow w-full max-w-md">
      <h2 className="text-2xl font-bold mb-4">Faucet</h2>
      <div className="mb-2">
        <input
          style={inputStyle}
          placeholder="Token Address (or leave blank for both)"
          value={token}
          onChange={e => setToken(e.target.value)}
          disabled={!isConnected}
        />
      </div>
      {token ? (
        isConnected ? (
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded w-full"
            onClick={() => { console.log('Faucet: Request single', token); request(token); }}
          >
            Request Token
          </button>
        ) : (
          <button
            className="bg-slate-700 text-white px-4 py-2 rounded w-full"
            onClick={connectWallet}
          >
            Connect Wallet
          </button>
        )
      ) : isConnected ? (
        <button
          className="bg-green-600 text-white px-4 py-2 rounded w-full"
          onClick={() => { console.log('Faucet: Request both'); requestBoth(); }}
        >
          Request Both Tokens
        </button>
      ) : (
        <button
          className="bg-slate-700 text-white px-4 py-2 rounded w-full"
          onClick={connectWallet}
        >
          Connect Wallet
        </button>
      )}

      {txStatus && (
        <div className="mt-2 text-sm p-2 rounded bg-gray-100 text-gray-800">
          {txStatus}
        </div>
      )}
    </div>
  );
}
