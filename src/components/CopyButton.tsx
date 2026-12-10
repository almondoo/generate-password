import { Button } from '@/components/ui/button';
import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export const CopyButton = ({
  copied,
  onClick,
}: {
  copied: boolean;
  onClick: () => void;
}) => (
  <Button
    type="button"
    variant="ghost"
    size="icon"
    className="size-11 sm:size-10"
    onClick={onClick}
    aria-label={copied ? 'コピー済み' : 'コピー'}
  >
    <AnimatePresence mode="wait" initial={false}>
      {copied ? (
        <motion.span
          key="check"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ duration: 0.15 }}
        >
          <Check aria-hidden="true" className="size-4 text-success" />
        </motion.span>
      ) : (
        <motion.span
          key="copy"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ duration: 0.15 }}
        >
          <Copy aria-hidden="true" className="size-4" />
        </motion.span>
      )}
    </AnimatePresence>
  </Button>
);
