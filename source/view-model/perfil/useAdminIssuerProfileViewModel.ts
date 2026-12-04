import { useState, useEffect, useCallback, useMemo } from "react";
import { UpdateIssuerProfileDto } from "../../model/entities/issuer-profile";
import { AdminIssuerProfileRepository } from "../../model/repositories/admin-issuer-profile.repository";
import { useSecureFetch } from "@/hooks/useSecureFetch";

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg"];

export function validateLogoFile(file: File): string | null {
  if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
    return "Formato inválido. Envie apenas arquivos PNG ou JPG.";
  }
  if (file.size > MAX_LOGO_SIZE_BYTES) {
    return "O arquivo excede o tamanho máximo permitido de 2 MB.";
  }
  return null;
}

export function useAdminIssuerProfileViewModel(
  userId: string | null,
  token: string | null
) {
  const [displayName, setDisplayName] = useState("");
  const [professionalRegistration, setProfessionalRegistration] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { secureFetch } = useSecureFetch();
  const repository = useMemo(() => new AdminIssuerProfileRepository(secureFetch), [secureFetch]);

  const loadProfile = useCallback(async () => {
    if (!userId) {
      setDisplayName("");
      setProfessionalRegistration("");
      setPhone("");
      setEmail("");
      setLogoPreviewUrl(null);
      setSelectedFile(null);
      setErrorMessage(null);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSelectedFile(null);
    try {
      const data = await repository.getProfile(userId);
      setDisplayName(data.displayName || "");
      setProfessionalRegistration(data.professionalRegistration || "");
      setPhone(data.phone || "");
      setEmail(data.email || "");
      setLogoPreviewUrl(data.logoUrl ?? null);
    } catch (err: any) {
      setErrorMessage(err.message || "Erro ao carregar dados profissionais");
    } finally {
      setIsLoading(false);
    }
  }, [repository, userId, token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFileChange = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setErrorMessage(null);
      return;
    }

    const validationError = validateLogoFile(file);
    if (validationError) {
      setSelectedFile(null);
      setErrorMessage(validationError);
      return;
    }

    setSelectedFile(file);
    setErrorMessage(null);
    if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      const url = URL.createObjectURL(file);
      setLogoPreviewUrl(url);
    }
  };

  const saveProfile = async (): Promise<boolean> => {
    if (!userId) return false;

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const dto: UpdateIssuerProfileDto = {
        displayName: displayName.trim(),
        professionalRegistration: professionalRegistration.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
      };

      await repository.updateProfile(userId, dto);

      if (selectedFile) {
        const logoRes = await repository.uploadLogo(userId, selectedFile);
        setLogoPreviewUrl(logoRes.logoUrl);
        setSelectedFile(null);
      }

      return true;
    } catch (err: any) {
      setErrorMessage(err.message || "Erro ao salvar dados profissionais");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    displayName,
    setDisplayName,
    professionalRegistration,
    setProfessionalRegistration,
    phone,
    setPhone,
    email,
    setEmail,
    logoPreviewUrl,
    selectedFile,
    handleFileChange,
    saveProfile,
    isLoading,
    isSaving,
    errorMessage,
  };
}
