import { Button } from "@/components/ui/button";
import { Delete } from "lucide-react";

interface PinPadProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
}

export default function PinPad({ value, onChange, maxLength = 4 }: PinPadProps) {
  const appendDigit = (digit: string) => {
    if (value.length < maxLength) {
      onChange(value + digit);
    }
  };

  const deleteDigit = () => {
    onChange(value.slice(0, -1));
  };

  const clear = () => {
    onChange("");
  };

  return (
    <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => (
        <Button
          key={digit}
          type="button"
          variant="outline"
          className="kiosk-number"
          onClick={() => appendDigit(digit.toString())}
          data-testid={`keypad-${digit}`}
        >
          {digit}
        </Button>
      ))}
      
      <Button
        type="button"
        variant="outline"
        className="kiosk-number text-destructive hover:bg-destructive hover:text-destructive-foreground"
        onClick={clear}
        data-testid="keypad-clear"
      >
        <Delete className="h-6 w-6" />
      </Button>
      
      <Button
        type="button"
        variant="outline"
        className="kiosk-number"
        onClick={() => appendDigit("0")}
        data-testid="keypad-0"
      >
        0
      </Button>
      
      <Button
        type="button"
        variant="outline"
        className="kiosk-number text-muted-foreground hover:bg-muted hover:text-foreground"
        onClick={deleteDigit}
        data-testid="keypad-backspace"
      >
        ⌫
      </Button>
    </div>
  );
}
