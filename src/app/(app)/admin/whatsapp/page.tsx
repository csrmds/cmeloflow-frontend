"use client";

import * as React from "react";
import { Link2, Loader as Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableEmpty,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { AuthGuard } from "@/components/shared/auth-guard";
import { api, extractErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type {
	ApiResponse,
	Client,
	WhatsappAccount,
	WhatsappAccountStatus,
} from "@/lib/types";

const STATUS_LABEL: Record<WhatsappAccountStatus, string> = {
	pending_link: "Aguardando vínculo",
	active: "Ativa",
	disconnected: "Desconectada",
	error: "Erro",
};

const STATUS_CLASS: Record<WhatsappAccountStatus, string> = {
	pending_link: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
	active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
	disconnected: "bg-secondary text-muted-foreground",
	error: "bg-destructive/15 text-destructive",
};

function WhatsappContent() {
	const [accounts, setAccounts] = React.useState<WhatsappAccount[]>([]);
	const [clients, setClients] = React.useState<Client[]>([]);
	const [loading, setLoading] = React.useState(true);
	const [error, setError] = React.useState<string | null>(null);
	const [notice, setNotice] = React.useState<string | null>(null);
	const [busyId, setBusyId] = React.useState<number | null>(null);

	const [linkTarget, setLinkTarget] = React.useState<WhatsappAccount | null>(null);
	const [clientId, setClientId] = React.useState("");
	const [linking, setLinking] = React.useState(false);
	const [linkError, setLinkError] = React.useState<string | null>(null);

	const load = React.useCallback(async () => {
		try {
			const [acc, cli] = await Promise.all([
				api.get<ApiResponse<WhatsappAccount[]>>("/whatsapp/accounts"),
				api.get<ApiResponse<Client[]>>("/clients"),
			]);
			setAccounts(acc.data.data);
			setClients(cli.data.data);
			setError(null);
		} catch (err) {
			setError(extractErrorMessage(err, "Erro ao carregar contas WhatsApp."));
		} finally {
			setLoading(false);
		}
	}, []);

	React.useEffect(() => {
		load();
	}, [load]);

	const handleRefresh = async (account: WhatsappAccount) => {
		setBusyId(account.id);
		setNotice(null);
		setError(null);
		try {
			await api.post(`/whatsapp/accounts/${account.id}/refresh`);
			setNotice(`Conta ${account.waba_id} atualizada.`);
			await load();
		} catch (err) {
			setError(extractErrorMessage(err, "Erro ao atualizar a conta."));
			await load();
		} finally {
			setBusyId(null);
		}
	};

	const openLink = (account: WhatsappAccount) => {
		setLinkTarget(account);
		setClientId("");
		setLinkError(null);
	};

	const handleLink = async () => {
		if (!linkTarget || !clientId) return;
		setLinking(true);
		setLinkError(null);
		try {
			const res = await api.post<ApiResponse<{ warnings?: string[] }>>(
				`/whatsapp/accounts/${linkTarget.id}/link`,
				{ client_id: Number(clientId) }
			);
			const warnings = res.data.data?.warnings ?? [];
			setNotice(
				["Conta vinculada ao cliente.", ...warnings].join(" ")
			);
			setLinkTarget(null);
			await load();
		} catch (err) {
			setLinkError(extractErrorMessage(err, "Erro ao vincular a conta."));
		} finally {
			setLinking(false);
		}
	};

	return (
		<div>
			<PageHeader
				title="Contas WhatsApp"
				description="Contas conectadas pelo cadastro incorporado da Meta. Vincule cada conta ao cliente correspondente."
				actions={
					<Button variant="outline" onClick={() => { setLoading(true); load(); }}>
						<RefreshCw className="h-4 w-4" />
						Recarregar
					</Button>
				}
			/>

			{error && <p className="mb-4 text-sm text-destructive">{error}</p>}
			{notice && <p className="mb-4 text-sm text-muted-foreground">{notice}</p>}

			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Cliente</TableHead>
						<TableHead>Números</TableHead>
						<TableHead>WABA ID</TableHead>
						<TableHead className="w-44">Status</TableHead>
						<TableHead className="w-40">Cadastro em</TableHead>
						<TableHead className="w-56 text-right">Ações</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{loading ? (
						<TableEmpty colSpan={6}>Carregando…</TableEmpty>
					) : accounts.length === 0 ? (
						<TableEmpty colSpan={6}>
							Nenhuma conta conectada ainda. Envie o link de cadastro ao cliente.
						</TableEmpty>
					) : (
						accounts.map((a) => (
							<TableRow key={a.id}>
								<TableCell className="font-medium">
									{a.client_name ? (
										a.client_name
									) : (
										<span className="text-muted-foreground">— sem vínculo —</span>
									)}
								</TableCell>

								<TableCell>
									{a.phones.length === 0 ? (
										<span className="text-muted-foreground">—</span>
									) : (
										<div className="space-y-1">
											{a.phones.map((p) => (
												<div key={p.id} className="flex flex-wrap items-center gap-2">
													<span className="font-medium">
														{p.display_phone_number || p.phone_number_id}
													</span>
													{p.verified_name && (
														<span className="text-xs text-muted-foreground">
															{p.verified_name}
														</span>
													)}
													{p.is_on_biz_app === null ? null : (
														<span className="rounded-md bg-secondary px-2 py-0.5 text-xs">
															{p.is_on_biz_app ? "Coexistência" : "Somente API"}
														</span>
													)}
												</div>
											))}
										</div>
									)}
								</TableCell>

								<TableCell className="text-muted-foreground">{a.waba_id}</TableCell>

								<TableCell>
									<span
										className={`rounded-md px-2 py-0.5 text-xs ${STATUS_CLASS[a.status]}`}
									>
										{STATUS_LABEL[a.status]}
									</span>
									{a.last_error && (
										<p className="mt-1 max-w-[18rem] text-xs text-destructive">
											{a.last_error}
										</p>
									)}
								</TableCell>

								<TableCell className="text-muted-foreground">
									{formatDate(a.onboarded_at ?? a.created_at)}
								</TableCell>

								<TableCell>
									<div className="flex justify-end gap-2">
										{a.status === "pending_link" && (
											<Button size="sm" onClick={() => openLink(a)}>
												<Link2 className="h-4 w-4" />
												Vincular
											</Button>
										)}
										<Button
											size="sm"
											variant="outline"
											onClick={() => handleRefresh(a)}
											disabled={busyId === a.id}
										>
											{busyId === a.id ? (
												<Loader2 className="h-4 w-4 animate-spin" />
											) : (
												<RefreshCw className="h-4 w-4" />
											)}
											Atualizar
										</Button>
									</div>
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>

			<Dialog
				open={linkTarget !== null}
				onOpenChange={(open) => {
					if (!open && !linking) setLinkTarget(null);
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Vincular conta a um cliente</DialogTitle>
						<DialogDescription>
							{linkTarget?.phones
								.map((p) => p.display_phone_number || p.phone_number_id)
								.join(", ") || linkTarget?.waba_id}
							{" "}será cadastrado nos telefones do cliente escolhido.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-1.5">
						<Label>Cliente</Label>
						<Select value={clientId} onValueChange={setClientId}>
							<SelectTrigger>
								<SelectValue placeholder="Selecione o cliente" />
							</SelectTrigger>
							<SelectContent>
								{clients.map((c) => (
									<SelectItem key={c.id} value={String(c.id)}>
										{c.name || c.email || "Sem nome"} (#{c.id})
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					{linkError && <p className="text-sm text-destructive">{linkError}</p>}

					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setLinkTarget(null)}
							disabled={linking}
						>
							Cancelar
						</Button>
						<Button onClick={handleLink} disabled={!clientId || linking}>
							{linking ? "Vinculando…" : "Vincular"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}

export default function WhatsappAdminPage() {
	return (
		<AuthGuard requireRole="admin">
			<WhatsappContent />
		</AuthGuard>
	);
}
