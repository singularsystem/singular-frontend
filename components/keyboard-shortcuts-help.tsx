"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Keyboard } from "lucide-react";
import { useEffect, useState } from "react";

export function KeyboardShortcutsHelp() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "k") {
        setOpen((prev) => !prev);
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="hidden md:inline-flex fixed bottom-20 right-4 z-50 rounded-full h-10 w-10 bg-background/95 backdrop-blur shadow-lg"
          aria-label="Atalhos de teclado"
        >
          <Keyboard className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Atalhos de Teclado</DialogTitle>
          <DialogDescription>
            Use estes atalhos para navegar mais rapidamente pelo sistema.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Navegação Geral</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span>Navegar entre elementos</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs">Tab</kbd>
              </div>
              <div className="flex justify-between gap-2">
                <span>Ativar botão ou link</span>
                <div>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">
                    Enter
                  </kbd>{" "}
                  ou{" "}
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">
                    Espaço
                  </kbd>
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <span>Fechar janela ou menu</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs">Esc</kbd>
              </div>
              <div className="flex justify-between gap-2">
                <span>Abrir ou fechar esta ajuda</span>
                <div>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">Alt</kbd>{" "}
                  + <kbd className="px-2 py-1 bg-muted rounded text-xs">K</kbd>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-2">Leitura em Voz Alta</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span>Ler texto selecionado</span>
                <div>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">Alt</kbd>{" "}
                  + <kbd className="px-2 py-1 bg-muted rounded text-xs">T</kbd>
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <span>Parar leitura</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs">Esc</kbd>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
