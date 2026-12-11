'use client';

import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/CopyButton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { ArrowLeftRight, FileJson } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { KeyboardEvent, useCallback, useState } from 'react';
import { yamlToJson, jsonToYaml } from '../yaml-json/convertYamlJson';
import { csvToJson, jsonToCsv } from '../csv-json/convertCsvJson';
import { tomlToJson, jsonToToml } from '../toml-json/convertTomlJson';
import { xmlToJson, jsonToXml } from '../xml-json/convertXmlJson';

interface FormatConfig {
  id: string;
  label: string;
  toJson: (input: string) => string;
  fromJson: (input: string) => string;
  placeholder: string;
}

const formats: FormatConfig[] = [
  { id: 'yaml', label: 'YAML', toJson: yamlToJson, fromJson: jsonToYaml, placeholder: 'YAMLを入力...' },
  { id: 'csv', label: 'CSV', toJson: csvToJson, fromJson: jsonToCsv, placeholder: 'CSVを入力...' },
  { id: 'toml', label: 'TOML', toJson: tomlToJson, fromJson: jsonToToml, placeholder: 'TOMLを入力...' },
  { id: 'xml', label: 'XML', toJson: xmlToJson, fromJson: jsonToXml, placeholder: 'XMLを入力...' },
];

// 変換方向の選択肢（toJson=true が「X → JSON」）
const directions = [
  { id: 'to', toJson: true },
  { id: 'from', toJson: false },
];

const ConverterPanel =({ format }: { format: FormatConfig }) => {
  const [toJson, setToJson] = useState(true);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const { copiedKey, copy } = useCopyToClipboard();

  const handleConvert = useCallback(() => {
    setError('');
    try {
      setOutput(toJson ? format.toJson(input) : format.fromJson(input));
    } catch {
      setError('変換に失敗しました。入力値を確認してください。');
      setOutput('');
    }
  }, [toJson, format, input]);

  const toggleMode = useCallback(() => {
    setToJson((prev) => !prev);
    setInput(output);
    setOutput('');
    setError('');
  }, [output]);

  // 変換方向を切り替えたら前の方向の入出力は持ち越さない（同じ方向の再選択では消さない）
  const selectDirection = useCallback((next: boolean) => {
    if (next === toJson) return;
    setToJson(next);
    setInput('');
    setOutput('');
    setError('');
  }, [toJson]);

  // 矢印キーでラジオ間を移動（選択も追従）
  const handleDirectionKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const next = !toJson;
    selectDirection(next);
    const target = e.currentTarget.querySelector<HTMLButtonElement>(
      `[data-direction="${next ? 'to' : 'from'}"]`,
    );
    target?.focus();
  };

  const inputLabel =toJson ? format.label : 'JSON';
  const outputLabel = toJson ? 'JSON' : format.label;
  const placeholder = toJson ? format.placeholder : 'JSONを入力...';

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <span id={`${format.id}-direction-label`} className="field-label">
          変換方向
        </span>
        <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-1">
          <div
            role="radiogroup"
            aria-labelledby={`${format.id}-direction-label`}
            className="grid min-w-0 flex-1 grid-cols-2 gap-1"
            onKeyDown={handleDirectionKeyDown}
          >
            {directions.map((d) => {
              const selected = toJson === d.toJson;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  data-direction={d.id}
                  onClick={() => selectDirection(d.toJson)}
                  className={cn(
                    // sm未満は44px高・全幅いっぱいに広げ、折り返しを防ぐ
                    'h-11 min-w-0 flex-1 cursor-pointer rounded-md border px-1.5 font-mono text-[13px] whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:px-3 sm:text-sm',
                    selected
                      ? 'border-primary/40 bg-primary/15 text-foreground'
                      : 'border-transparent text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  {d.id === 'to' ? `${format.label} → JSON` : `JSON → ${format.label}`}
                </button>
              );
            })}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 shrink-0 sm:size-9"
            onClick={toggleMode}
            aria-label="入出力を入れ替える"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={toJson ? 'to' : 'from'}
          className="space-y-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.2 }}
        >
          <div className="space-y-2">
            <label htmlFor={`${format.id}-input`} className="field-label">
              {inputLabel}
            </label>
            <Textarea
              id={`${format.id}-input`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={placeholder}
              rows={5}
              className="font-mono"
            />
          </div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button type="button" className="w-full" onClick={handleConvert}>
              変換
            </Button>
          </motion.div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <AnimatePresence>
            {output && (
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between">
                  <label htmlFor={`${format.id}-output`} className="field-label">
                    {outputLabel}
                  </label>
                  <CopyButton copied={copiedKey !== null} onClick={() => copy(output)} />
                </div>
                <Textarea
                  id={`${format.id}-output`}
                  value={output}
                  readOnly
                  rows={5}
                  className="font-mono"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const JsonConvertPage = () => (
  <ToolPageLayout icon={FileJson} title="JSON 変換">
    <Tabs defaultValue="yaml">
      {/* sm未満はタブを44px以上の高さにする */}
      <TabsList className="w-full group-data-[orientation=horizontal]/tabs:h-[52px] sm:group-data-[orientation=horizontal]/tabs:h-10">
        {formats.map((f) => (
          <TabsTrigger key={f.id} value={f.id} className="flex-1">
            {f.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {formats.map((f) => (
        <TabsContent key={f.id} value={f.id}>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ConverterPanel format={f} />
          </motion.div>
        </TabsContent>
      ))}
    </Tabs>
  </ToolPageLayout>
);

export default JsonConvertPage;
