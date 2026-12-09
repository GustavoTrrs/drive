import { Briefcase, Code2, Globe, Link2, Mail, MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/shared/InstagramIcon";
import type { MemberLinkType } from "@/services/members.service";

export function MemberLinkIcon({
  tipo,
  className,
}: {
  tipo: MemberLinkType;
  className?: string;
}) {
  switch (tipo) {
    case "INSTAGRAM":
      return <InstagramIcon className={className} />;
    case "LINKEDIN":
      return <Briefcase className={className} />;
    case "GITHUB":
      return <Code2 className={className} />;
    case "WHATSAPP":
      return <MessageCircle className={className} />;
    case "EMAIL":
      return <Mail className={className} />;
    case "WEBSITE":
      return <Globe className={className} />;
    default:
      return <Link2 className={className} />;
  }
}
