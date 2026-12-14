import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { FileText } from "lucide-react";

export function VerificationDocumentButton({ documentPath }: { documentPath: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const prepare = async () => {
    setLoading(true);
    try {
      if (/^https?:/i.test(documentPath)) throw new Error("Eski hujjat avval yopiq saqlash joyiga ko'chirilishi kerak");
      const { data, error } = await supabase.storage.from("verification-documents").createSignedUrl(documentPath, 60);
      if (error || !data?.signedUrl) throw error ?? new Error("Hujjat topilmadi");
      setUrl(data.signedUrl);
    } catch {
      toast({ title: "Xatolik", description: "Hujjatni ochib bo'lmadi. Administratorga murojaat qiling.", variant: "destructive" });
    } finally { setLoading(false); }
  };
  return url ? <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">Hujjatni ochish</a>
    : <Button variant="link" size="sm" disabled={loading} onClick={prepare}><FileText className="h-4 w-4 mr-1" />{loading ? "Tayyorlanmoqda..." : "Hujjatni ko'rish"}</Button>;
}
