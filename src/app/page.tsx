'use client';

import { useCommandPalette } from '@/components/CommandPalette';
import EntropyMeter from '@/components/EntropyMeter';
import GeneratorPage from '@/components/GeneratorPage';
import ScrambleWord from '@/components/ScrambleWord';
import { useIsMac } from '@/hooks/useIsMac';
import { toolCategories, tools } from '@/lib/tools';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Key, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type CSSProperties } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { PasswordInputs, SYMBOL } from './generatePassword';
import { estimateEntropy } from './passwordEntropy';
import useGeneratePassword from './useGeneratePassword';

const levels = [
  { label: '英字', value: '1' },
  { label: '英数字', value: '2' },
  { label: '英数字記号', value: '3' },
  { label: 'カスタム', value: '4' },
];

const CUSTOM_NUMBER = '4';
const symbolChars = SYMBOL.split('');

// ヒーローで切り替えて見せる動詞（参照を固定するためモジュール定数）
const VERBS = ['Convert.', 'Format.', 'Decode.', 'Hash.', 'Parse.', 'Diff.'] as const;

const step = (i: number) => ({ '--i': i }) as CSSProperties;

// ホーム上部のヒーロー（見出し h1 はジェネレーター側に 1 つだけ）
const Hero = () => {
  const { openCommandPalette } = useCommandPalette();
  const isMac = useIsMac();

  return (
    <section aria-label="イントロ" className="mb-10 space-y-5 sm:mb-16 sm:space-y-7">
      <p
        className="animate-rise flex items-center gap-2.5 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase"
        style={step(0)}
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
        />
        <span className="whitespace-nowrap">Developer toolkit</span>
        <span aria-hidden="true" className="text-foreground/30">
          /
        </span>
        <span className="whitespace-nowrap tabular-nums">
          {tools.length} tools
          {/* 狭い画面では 1 行に収めるためカテゴリ数を省く */}
          <span className="max-sm:hidden"> · {toolCategories.length} categories</span>
        </span>
      </p>

      {/* 等幅の大見出し。3 語目は動詞が入れ替わる（読み上げは固定文言） */}
      <p className="font-mono text-[clamp(1.875rem,7.4vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.045em]">
        <span className="sr-only">Generate. Encode. Convert.</span>
        <span aria-hidden="true" className="animate-rise block" style={step(1)}>
          Generate. Encode.
        </span>
        <span
          aria-hidden="true"
          className="animate-rise block whitespace-nowrap"
          style={step(2)}
        >
          <ScrambleWord
            words={VERBS}
            className="text-primary [text-shadow:0_0_36px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
          />
          <span className="animate-caret ml-[0.12em] inline-block h-[0.78em] w-[0.42em] translate-y-[0.08em] bg-primary/90" />
        </span>
      </p>

      {/* sm 未満ではヘッダーに検索があるため、説明文と検索ボタンは隠してフォームを上に寄せる */}
      <div
        className="animate-rise hidden flex-wrap items-center gap-x-6 gap-y-4 sm:flex"
        style={step(3)}
      >
        <button
          type="button"
          onClick={openCommandPalette}
          aria-label="ツールを検索する（コマンドパレットを開く）"
          className="group flex h-12 w-full max-w-sm cursor-pointer touch-manipulation items-center gap-3 rounded-xl border border-input bg-card/60 px-4 text-sm text-muted-foreground shadow-[inset_0_1px_0_0_var(--card-highlight)] backdrop-blur transition-[color,border-color,box-shadow] duration-200 outline-none hover:border-primary/50 hover:text-foreground hover:shadow-[inset_0_1px_0_0_var(--card-highlight),0_0_0_4px_color-mix(in_oklab,var(--primary)_10%,transparent)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Search
            aria-hidden="true"
            className="size-4 shrink-0 transition-colors group-hover:text-primary"
          />
          <span>{tools.length} のツールから検索…</span>
          <kbd
            aria-hidden="true"
            data-hint
            className="ml-auto rounded-md border bg-background/60 px-1.5 py-0.5 font-mono text-[11px]"
          >
            {isMac ? '⌘K' : 'Ctrl K'}
          </kbd>
        </button>
        <p className="text-sm text-muted-foreground [text-wrap:balance] [word-break:auto-phrase]">
          開発で使う小さな道具を、ひとつの場所に。
        </p>
      </div>
    </section>
  );
};

const Home = () => {
  const [stringLength, setStringLength] = useState<number>(0);
  const { generatedPasswords, handleGenerate } = useGeneratePassword();
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PasswordInputs>({
    defaultValues: {
      level: '1',
      custom: {
        number: false,
        duplication: false,
        upperCaseOnly: false,
        lowerCaseOnly: false,
      },
      symbols: [],
      length: 12,
      generatedNumber: 10,
    },
  });

  const watchLevel = watch('level');
  // 入力中の設定から強度を見積もる（生成と同じ文字集合を使う）
  const entropy = estimateEntropy({
    level: watchLevel,
    custom: watch('custom'),
    symbols: watch('symbols'),
    length: watch('length'),
  });

  const onSubmit: SubmitHandler<PasswordInputs> = (data: PasswordInputs) => {
    setStringLength(Number(data.length));
    handleGenerate(data);
  };

  return (
    <>
    <Hero />
    <GeneratorPage
      icon={Key}
      title="パスワード生成"
      buttonLabel="パスワード生成"
      results={generatedPasswords}
      colorizeResults
      onSubmit={handleSubmit(onSubmit)}
      notice={
        generatedPasswords.length > 0 && generatedPasswords[0].length !== stringLength ? (
          <p className="mb-4 text-sm text-muted-foreground">
            重複を含めないので<span className="font-bold">{generatedPasswords[0].length}文字</span>になりました
          </p>
        ) : undefined
      }
    >
      {/* レベル */}
      <div className="space-y-2">
        <Label className="field-label">レベル</Label>
        <Controller
          name="level"
          control={control}
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              className="flex flex-wrap gap-3"
            >
              {levels.map((radio) => (
                <Label
                  key={radio.value}
                  htmlFor={`level-${radio.value}`}
                  className="option-chip"
                >
                  <RadioGroupItem value={radio.value} id={`level-${radio.value}`} />
                  {radio.label}
                </Label>
              ))}
            </RadioGroup>
          )}
        />
      </div>

      {/* オプション（重複・大文字/小文字は generatePassword 上で全レベルに効くため常時表示） */}
      <div className="space-y-2">
        <Label className="field-label">オプション</Label>
        <Controller
          name="custom"
          control={control}
          render={({ field }) => (
            <div className="flex flex-wrap gap-3">
              <Label htmlFor="custom-duplication" className="option-chip">
                <Checkbox
                  id="custom-duplication"
                  checked={field.value.duplication}
                  onCheckedChange={(checked) =>
                    field.onChange({ ...field.value, duplication: !!checked })
                  }
                />
                文字の重複を含めない
              </Label>
              <Label htmlFor="custom-upper" className="option-chip">
                <Checkbox
                  id="custom-upper"
                  checked={field.value.upperCaseOnly}
                  onCheckedChange={(checked) =>
                    field.onChange({ ...field.value, upperCaseOnly: !!checked })
                  }
                  disabled={field.value.lowerCaseOnly}
                />
                大文字のみ
              </Label>
              <Label htmlFor="custom-lower" className="option-chip">
                <Checkbox
                  id="custom-lower"
                  checked={field.value.lowerCaseOnly}
                  onCheckedChange={(checked) =>
                    field.onChange({ ...field.value, lowerCaseOnly: !!checked })
                  }
                  disabled={field.value.upperCaseOnly}
                />
                小文字のみ
              </Label>
            </div>
          )}
        />
      </div>

      {/* カスタムレベル専用（数字・記号）。非表示でもフォーム値は保持される */}
      <AnimatePresence initial={false}>
        {watchLevel === CUSTOM_NUMBER && (
          <motion.div
            key="custom-only"
            className="-m-1 overflow-hidden p-1"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="space-y-6">
      <div className="space-y-2">
        <Label className="field-label">カスタム</Label>
        <Controller
          name="custom"
          control={control}
          render={({ field }) => (
            <div className="flex flex-wrap gap-3">
              <Label htmlFor="custom-number" className="option-chip">
                <Checkbox
                  id="custom-number"
                  checked={field.value.number}
                  onCheckedChange={(checked) =>
                    field.onChange({ ...field.value, number: !!checked })
                  }
                />
                数字を含めるか
              </Label>
            </div>
          )}
        />
      </div>

      {/* 記号 */}
      <div className="space-y-2">
        <Label className="field-label">記号</Label>
        <Controller
          name="symbols"
          control={control}
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              <Label htmlFor="symbols-all" className="option-chip">
                <Checkbox
                  id="symbols-all"
                  checked={field.value.length === symbolChars.length}
                  onCheckedChange={(checked) =>
                    field.onChange(checked ? [...symbolChars] : [])
                  }
                />
                全て
              </Label>
              {symbolChars.map((symbol, i) => (
                <Label key={symbol} htmlFor={`symbol-${i}`} className="option-chip option-chip-compact font-mono">
                  <Checkbox
                    id={`symbol-${i}`}
                    checked={field.value.includes(symbol)}
                    onCheckedChange={(checked) => {
                      const values = checked
                        ? [...field.value, symbol]
                        : field.value.filter((v) => v !== symbol);
                      field.onChange(values);
                    }}
                  />
                  {symbol}
                </Label>
              ))}
            </div>
          )}
        />
      </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4">
      {/* パスワードの長さ */}
      <div className="space-y-2">
        <Label htmlFor="lengthField" className="field-label">
          パスワードの長さ
        </Label>
        <Controller
          name="length"
          control={control}
          rules={{
            required: '数字を入力してください。',
            min: { value: 1, message: '1以上を指定してください。' },
            max: { value: 100, message: '100以下を指定してください。' },
          }}
          render={({ field }) => (
            <Input {...field} id="lengthField" type="number" className="w-full" />
          )}
        />
        {errors.length?.message && (
          <p className="text-sm text-destructive">{errors.length.message}</p>
        )}
      </div>

      {/* 生成数 */}
      <div className="space-y-2">
        <Label htmlFor="generatedNumberField" className="field-label">
          生成数
        </Label>
        <Controller
          name="generatedNumber"
          control={control}
          rules={{
            required: '数字を入力してください。',
            min: { value: 1, message: '1以上を指定してください。' },
            max: { value: 100, message: '100以下を指定してください。' },
          }}
          render={({ field }) => (
            <Input {...field} id="generatedNumberField" type="number" className="w-full" />
          )}
        />
        {errors.generatedNumber?.message && (
          <p className="text-sm text-destructive">{errors.generatedNumber.message}</p>
        )}
      </div>
      </div>

      <EntropyMeter estimate={entropy} />
    </GeneratorPage>
    </>
  );
};

export default Home;
