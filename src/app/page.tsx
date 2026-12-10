'use client';

import { useCommandPalette } from '@/components/CommandPalette';
import GeneratorPage from '@/components/GeneratorPage';
import { useIsMac } from '@/hooks/useIsMac';
import { tools } from '@/lib/tools';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Key } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { PasswordInputs, SYMBOL } from './generatePassword';
import useGeneratePassword from './useGeneratePassword';

const levels = [
  { label: '英字', value: '1' },
  { label: '英数字', value: '2' },
  { label: '英数字記号', value: '3' },
  { label: 'カスタム', value: '4' },
];

const CUSTOM_NUMBER = '4';
const symbolChars = SYMBOL.split('');

// ホーム上部のコンパクトなヒーロー（見出し h1 はジェネレーター側に 1 つだけ）
const Hero = () => {
  const { openCommandPalette } = useCommandPalette();
  const isMac = useIsMac();

  return (
    <section aria-label="イントロ" className="mb-4 space-y-2 sm:mb-8 sm:space-y-3">
      <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
        {'// developer toolkit'}
      </p>
      <p className="font-mono text-2xl leading-[1.1] font-semibold tracking-tight sm:text-3xl lg:text-4xl">
        Generate. Encode. <span className="text-primary">Convert.</span>
      </p>
      {/* sm 未満ではヘッダーに検索があるため、説明文と検索ボタンは隠してフォームを上に寄せる */}
      <p className="hidden text-sm text-muted-foreground [text-wrap:balance] [word-break:auto-phrase] sm:block sm:text-base">
        開発で使う {tools.length} の小さな道具を、ひとつの場所に。
      </p>
      <button
        type="button"
        onClick={openCommandPalette}
        aria-label="ツールを検索する（コマンドパレットを開く）"
        className="hidden h-10 cursor-pointer sm:inline-flex touch-manipulation items-center gap-2 rounded-lg border border-input px-3 text-sm text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background pointer-coarse:h-11"
      >
        <span>ツールを検索</span>
        <kbd
          aria-hidden="true"
          className="rounded-md border px-1.5 py-0.5 font-mono text-[11px] [@media(hover:none)]:hidden"
        >
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>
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
    </GeneratorPage>
    </>
  );
};

export default Home;
