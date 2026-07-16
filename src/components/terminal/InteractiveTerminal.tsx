import { useEffect, useRef } from 'react';
import { useMerchants } from '../../context/MerchantContext';

interface InteractiveTerminalProps {
  merchantId: string;
}

export function InteractiveTerminal({ merchantId }: InteractiveTerminalProps) {
  const { terminalLogs, terminalExecuting, clearTerminalLogs } = useMerchants();
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const logs = terminalLogs[merchantId] || [
    `[INFO] swym-telemetry-agent initialized for store: ${merchantId}`
  ];
  const isExecuting = terminalExecuting[merchantId] || false;

  // Auto-scroll to bottom of terminal whenever logs change
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, isExecuting]);

  return (
    <div className="flex flex-col bg-[#0B1020] border border-[#1F2937] rounded-terminal shadow-lg-custom overflow-hidden h-[380px] w-full font-mono text-sm text-[#E5E7EB] transition-all duration-300">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between bg-[#111827] border-b border-[#1F2937] px-4 py-2.5">
        <div className="flex items-center space-x-2">
          {/* Mock Window Dots */}
          <div className="w-3 h-3 rounded-full bg-[#EF4444] opacity-80" />
          <div className="w-3 h-3 rounded-full bg-[#F59E0B] opacity-80" />
          <div className="w-3 h-3 rounded-full bg-[#10B981] opacity-80" />
          <span className="text-xs text-[#94A3B8] ml-2 font-mono select-none">swym-telemetry-session://{merchantId}</span>
        </div>
        <button
          onClick={() => clearTerminalLogs(merchantId)}
          className="text-xs text-[#94A3B8] hover:text-[#E5E7EB] bg-[#1F2937] px-2.5 py-1 rounded-md transition-colors duration-200 border border-[#2E303A]"
        >
          Clear Logs
        </button>
      </div>

      {/* Terminal Output Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 select-text scrollbar-thin">
        {logs.map((log, index) => {
          let lineClass = 'text-[#E5E7EB]';
          if (log.startsWith('$')) {
            lineClass = 'text-[#A78BFA] font-bold'; // Command execution line
          } else if (log.includes('[SUCCESS]')) {
            lineClass = 'text-[#10B981] font-semibold'; // Green success messages
          } else if (log.includes('[ERROR]') || log.includes('[CRITICAL]')) {
            lineClass = 'text-[#EF4444] font-semibold'; // Red error messages
          } else if (log.includes('[WARNING]')) {
            lineClass = 'text-[#F59E0B] font-semibold'; // Yellow warning messages
          } else if (log.includes('[EXEC]')) {
            lineClass = 'text-[#0EA5E9]'; // Cyan loader logs
          } else if (log.includes('[SYSTEM]')) {
            lineClass = 'text-[#94A3B8] italic';
          }

          return (
            <div key={index} className={`leading-relaxed whitespace-pre-wrap ${lineClass}`}>
              {log}
            </div>
          );
        })}

        {/* Live typing animation indicator when command is running */}
        {isExecuting && (
          <div className="text-[#0EA5E9] flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-bounce [animation-delay:0.2s]" />
            <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-bounce [animation-delay:0.4s]" />
            <span className="text-xs italic text-slate-400 ml-1">Executing remote diagnostics...</span>
          </div>
        )}
        
        {/* Input prompt with blinking cursor */}
        <div className="flex items-center text-[#94A3B8] pt-1">
          <span>swym-cxe@swym-cli ~ %</span>
          <span className="ml-2 bg-[#6D28FF] w-2.5 h-4 inline-block animate-pulse duration-700" />
        </div>
        
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
