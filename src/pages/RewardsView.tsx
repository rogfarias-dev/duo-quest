import { useCallback, useMemo, useState } from "react";
import { useApp } from "../hooks/useApp";
import { otherPlayer, PLAYER_STYLE } from "../data/players";
import { REWARD_SUGGESTIONS } from "../data/mockRewards";
import type { PlayerId, PlayerProfile, Redemption, Reward } from "../types";
import { Button } from "../components/Button";
import { NewRewardModal } from "../components/NewRewardModal";
import { RedemptionDeliverySheet } from "../components/RedemptionDeliverySheet";
import { RewardCard } from "../components/RewardCard";
import { RewardIcon } from "../components/RewardIcon";
import { RewardRedemptionSheet } from "../components/RewardRedemptionSheet";
import PageHeader from "../components/PageHeader";
import ScreenBackground from "../components/ScreenBackground";
import { Plus, Trash2 } from "lucide-react";
import * as m from "motion/react-m";
import { indicatorTransition, popIn, reveal, slideIn, tap, tapCard } from "../lib/motion";
import { HeartIcon } from "../components/HeartIcon";

type RewardsTab = "para_voce" | "que_eu_ofereco" | "historico";

const TABS: { id: RewardsTab; label: string }[] = [
  { id: "para_voce", label: "Para você" },
  { id: "que_eu_ofereco", label: "Que eu ofereço" },
  { id: "historico", label: "Histórico" },
];

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não disponível";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

interface HistoryCardProps {
  redemption: Redemption;
  reward: Reward;
  currentPlayer: PlayerId;
  players: Record<PlayerId, PlayerProfile>;
  onSelect: (id: number) => void;
}

function HistoryCard({
  redemption,
  reward,
  currentPlayer,
  players,
  onSelect,
}: HistoryCardProps) {
  const offerer = players[reward.offeredBy];
  const redeemer = players[redemption.redeemedBy];
  const style = PLAYER_STYLE[offerer.color];
  const canDeliver =
    redemption.status === "pendente" && reward.offeredBy === currentPlayer;

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg text-painel ${style.bg}`}
      >
        <RewardIcon title={reward.title} size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-titulo text-base leading-tight font-bold uppercase">
          {reward.title}
        </span>
        <span className="mt-0.5 block text-xs text-texto-apagado">
          {redeemer.name} resgatou · {formatDateTime(redemption.createdAt)}
        </span>
        {redemption.status === "pendente" ? (
          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-mapa-rio px-2 py-0.5 font-bold text-painel">PENDENTE</span>
            <span className="text-texto-suave">
              {canDeliver
                ? "Toque para marcar como entregue"
                : `Aguardando ${offerer.name} entregar`}
            </span>
          </span>
        ) : (
          <span className="mt-1 inline-block rounded-full bg-mapa-parque px-2 py-0.5 text-xs font-bold text-painel">
            ENTREGUE
          </span>
        )}
      </span>
      <span className="shrink-0 font-titulo text-lg font-bold text-texto-suave">
        -{redemption.costPaid} <HeartIcon />
      </span>
    </>
  );

  return (
    <m.li {...reveal()}>
      {canDeliver ? (
        <m.button
          {...tapCard}
          type="button"
          onClick={() => onSelect(redemption.id)}
          aria-haspopup="dialog"
          className={`flex w-full items-center gap-3 rounded-xl border-t-[3px] bg-painel p-3 text-left text-white ${style.border}`}
        >
          {content}
        </m.button>
      ) : (
        <div className={`flex items-center gap-3 rounded-xl border-t-[3px] bg-painel p-3 text-white ${style.border} ${redemption.status === "entregue" ? "opacity-60" : ""}`}>
          {content}
        </div>
      )}
    </m.li>
  );
}

const RewardsView = () => {
  const {
    rewards,
    redemptions,
    addReward,
    removeReward,
    redeemReward,
    deliverRedemption,
    balanceOf,
    hasPendingRedemption,
    players,
    currentPlayer,
  } = useApp();

  const [tab, setTab] = useState<RewardsTab>("para_voce");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRewardId, setSelectedRewardId] = useState<number | null>(null);
  const [selectedRedemptionId, setSelectedRedemptionId] = useState<number | null>(null);
  const [confirmingRewardId, setConfirmingRewardId] = useState<number | null>(null);
  const [deleteFeedback, setDeleteFeedback] = useState("");
  const [actionFeedback, setActionFeedback] = useState("");

  const currentPlayerProfile = players[currentPlayer];
  const partnerId = otherPlayer(currentPlayer);
  const partner = players[partnerId];
  const currentBalance = balanceOf(currentPlayer);
  const currentStyle = PLAYER_STYLE[currentPlayerProfile.color];

  const offeredToMe = useMemo(
    () => rewards.filter((reward) => reward.active && reward.offeredBy === partnerId),
    [rewards, partnerId],
  );
  const offeredByMe = useMemo(
    () => rewards.filter((reward) => reward.active && reward.offeredBy === currentPlayer),
    [rewards, currentPlayer],
  );
  const visibleSuggestions = useMemo(
    () =>
      REWARD_SUGGESTIONS.filter(
        (suggestion) =>
          !offeredByMe.some(
            (reward) => reward.title.toLocaleLowerCase("pt-BR") === suggestion.title.toLocaleLowerCase("pt-BR"),
          ),
      ),
    [offeredByMe],
  );
  const selectedReward =
    rewards.find((reward) => reward.id === selectedRewardId && reward.active) ?? null;
  const selectedRedemption =
    redemptions.find((redemption) => redemption.id === selectedRedemptionId) ?? null;
  const deliveryReward = selectedRedemption
    ? rewards.find((reward) => reward.id === selectedRedemption.rewardId) ?? null
    : null;
  const history = useMemo(
    () =>
      [...redemptions].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [redemptions],
  );

  const closeRewardSheet = useCallback(() => setSelectedRewardId(null), []);
  const closeDeliverySheet = useCallback(() => setSelectedRedemptionId(null), []);
  const closeCreateModal = useCallback(() => setCreateOpen(false), []);

  function handleAddReward(title: string, cost: number): boolean {
    const created = addReward({ title, cost }, currentPlayer);
    if (created) {
      setCreateOpen(false);
      setActionFeedback("Prêmio adicionado! Ele já aparece na aba Para você do parceiro(a).");
      setTab("que_eu_ofereco");
    }
    return created;
  }

  function handleRemoveReward(id: number) {
    setDeleteFeedback("");
    const result = removeReward(id, currentPlayer);
    if (result === "removed") {
      setConfirmingRewardId(null);
      setActionFeedback("Prêmio removido da sua lista.");
      return;
    }
    if (result === "pending_redemption") {
      setDeleteFeedback("Este prêmio tem um resgate pendente e não pode ser removido.");
    } else {
      setDeleteFeedback("Não foi possível remover este prêmio.");
    }
  }

  function handleAddSuggestion(title: string, cost: number) {
    const created = addReward({ title, cost }, currentPlayer);
    if (created) setActionFeedback(`“${title}” foi adicionado aos seus prêmios.`);
  }

  function handleRedeem(id: number): boolean {
    const redeemed = redeemReward(id, currentPlayer);
    if (redeemed) {
      setActionFeedback("Prêmio resgatado! Seu parceiro(a) verá a entrega pendente no histórico.");
    }
    return redeemed;
  }

  function handleDeliver(id: number): boolean {
    const delivered = deliverRedemption(id, currentPlayer);
    if (delivered) setActionFeedback("Entrega marcada como concluída.");
    return delivered;
  }

  return (
    <>
      <ScreenBackground>
        <PageHeader title="Recompensas" subtitle={`Visão de ${currentPlayerProfile.name}`}>
          <div className={`min-w-[4.5rem] rounded-md border-b-[3px] ${currentStyle.border} bg-painel px-3.5 py-2 text-right text-white`}>
            <p className="font-titulo text-[2rem] leading-none font-semibold tabular-nums">
              <span className={currentStyle.text}><HeartIcon decorative /> </span>
              {currentBalance}
              <span className="sr-only"> corações</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold tracking-[0.14em] text-texto-apagado uppercase">Seu saldo</p>
          </div>
        </PageHeader>

        <div
          role="tablist"
          aria-label="Abas de recompensas"
          className="flex gap-5 overflow-x-auto border-b border-white/10 px-5 [scrollbar-width:none]"
        >
          {TABS.map((item) => {
            const selected = tab === item.id;
            return (
              <m.button
                {...tap}
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setTab(item.id);
                  setActionFeedback("");
                }}
                className={`relative mb-0 shrink-0 border-b-2 border-transparent min-h-[44px] font-titulo text-sm tracking-wide whitespace-nowrap uppercase transition-colors ${selected ? "text-rosa" : "text-texto-apagado"}`}
              >
                {item.label}
                {selected && (
                  <m.span
                    layoutId="reward-tab"
                    layoutDependency={tab}
                    transition={indicatorTransition}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rosa"
                  />
                )}
              </m.button>
            );
          })}
        </div>

        <section className="flex flex-1 flex-col px-5 pt-4 pb-6">
          {actionFeedback && (
            <m.p {...popIn} role="status" className="mb-3 rounded-lg bg-painel px-3 py-2 text-xs text-texto-suave">
              {actionFeedback}
            </m.p>
          )}

          <m.div key={tab} {...slideIn} className={tab === "que_eu_ofereco" ? "pb-20" : undefined}>
          {tab === "para_voce" && (
            offeredToMe.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {offeredToMe.map((reward) => (
                  <RewardCard
                    key={reward.id}
                    reward={reward}
                    offerer={partner}
                    balance={currentBalance}
                    onSelect={(selected) => {
                      setActionFeedback("");
                      setSelectedRewardId(selected.id);
                    }}
                  />
                ))}
              </ul>
            ) : (
              <p className="rounded-xl bg-painel p-4 text-sm text-texto-suave">
                {partner.name} ainda não oferece prêmios. Que tal pedir uma surpresa?
              </p>
            )
          )}

          {tab === "que_eu_ofereco" && (
            <div className="flex flex-col gap-6">
              <section>
                <h2 className="font-titulo mb-3 text-sm font-bold tracking-wide text-texto-apagado uppercase">
                  Meus prêmios
                </h2>
                {offeredByMe.length > 0 ? (
                  <ul className="flex flex-col gap-3">
                    {offeredByMe.map((reward) => {
                      const hasPending = hasPendingRedemption(reward.id);
                      return (
                        <m.li key={reward.id} {...reveal()} className="flex flex-col gap-2">
                          <div className={`flex items-center gap-3 rounded-xl border-t-[3px] bg-painel p-3 ${currentStyle.border}`}>
                            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg text-painel ${currentStyle.bg}`} aria-hidden="true">
                              <RewardIcon title={reward.title} size={20} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-titulo text-base font-bold text-white uppercase">{reward.title}</p>
                              <p className="text-xs text-texto-apagado">Você oferece para {partner.name}</p>
                              {hasPending && (
                                <p className="mt-1 text-xs text-mapa-rio">
                                  Há um resgate pendente. Remoção bloqueada.
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 font-titulo text-lg font-bold text-rosa"><HeartIcon /> {reward.cost}</span>
                            <m.button
                              {...(hasPending ? {} : tap)}
                              type="button"
                              disabled={hasPending}
                              aria-label={`Remover ${reward.title}`}
                              aria-describedby={hasPending ? `pending-${reward.id}` : undefined}
                              onClick={() => {
                                setDeleteFeedback("");
                                setConfirmingRewardId(reward.id);
                              }}
                              className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-lg border border-white/20 text-texto-apagado disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Trash2 size={20} aria-hidden="true" />
                            </m.button>
                          </div>
                          {hasPending && <span id={`pending-${reward.id}`} className="sr-only">Este prêmio tem resgate pendente e não pode ser removido.</span>}
                          {confirmingRewardId === reward.id && !hasPending && (
                            <div className="rounded-xl bg-painel p-3">
                              <p className="text-sm text-white">Remover “{reward.title}” dos seus prêmios?</p>
                              <p className="mt-1 text-xs text-texto-apagado">Os registros de resgates anteriores serão mantidos no histórico.</p>
                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <Button variant="secondary" className="rounded-xl" onClick={() => setConfirmingRewardId(null)}>Cancelar</Button>
                                <Button variant="danger" className="rounded-xl" onClick={() => handleRemoveReward(reward.id)}>Remover</Button>
                              </div>
                            </div>
                          )}
                        </m.li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="rounded-xl bg-painel p-4 text-sm text-texto-suave">
                    Você ainda não oferece prêmios. Adicione uma sugestão ou crie o primeiro.
                  </p>
                )}
                {deleteFeedback && <p role="alert" className="mt-2 text-sm text-rosa-suave">{deleteFeedback}</p>}
              </section>

              <section>
                <h2 className="font-titulo mb-3 text-sm font-bold tracking-wide text-texto-apagado uppercase">
                  Sugestões para adicionar
                </h2>
                {visibleSuggestions.length > 0 ? (
                  <ul className="flex flex-col gap-2.5">
                    {visibleSuggestions.map((suggestion) => (
                      <m.li key={suggestion.id} {...reveal()} className="flex items-center gap-3 rounded-xl border border-texto-apagado/50 bg-painel p-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-titulo truncate text-sm font-bold text-white uppercase">{suggestion.title}</p>
                          <p className="text-[11px] text-texto-apagado"><HeartIcon /> {suggestion.cost} sugerido</p>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="inline-flex items-center gap-1 rounded-lg"
                          onClick={() => handleAddSuggestion(suggestion.title, suggestion.cost)}
                        >
                          <Plus size={16} aria-hidden="true" />
                          Adicionar
                        </Button>
                      </m.li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-texto-apagado">Você já adicionou todas as sugestões.</p>
                )}
              </section>
            </div>
          )}

          {tab === "historico" && (
            history.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {history.map((redemption) => {
                  const reward = rewards.find((item) => item.id === redemption.rewardId);
                  if (!reward) return null;
                  return (
                    <HistoryCard
                      key={redemption.id}
                      redemption={redemption}
                      reward={reward}
                      currentPlayer={currentPlayer}
                      players={players}
                      onSelect={setSelectedRedemptionId}
                    />
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-xl bg-painel p-4 text-sm text-texto-suave">
                Nenhum resgate por aqui ainda. Quando alguém resgatar um prêmio, ele aparecerá neste histórico.
              </div>
            )
          )}

          </m.div>

          {tab === "que_eu_ofereco" && (
            <div className="pointer-events-none sticky bottom-3 z-10 mt-auto flex justify-end pt-5">
              <m.button
                {...tap}
                type="button"
                onClick={() => {
                  setActionFeedback("");
                  setCreateOpen(true);
                }}
                className="pointer-events-auto flex items-center gap-2 rounded-xl bg-rosa px-6 py-4 font-titulo text-base font-bold tracking-wide text-painel uppercase shadow-lg shadow-black/40"
              >
                <Plus size={20} aria-hidden="true" />
                Novo prêmio
              </m.button>
            </div>
          )}
        </section>
      </ScreenBackground>

      <RewardRedemptionSheet
        reward={selectedReward}
        offerer={selectedReward ? players[selectedReward.offeredBy] : null}
        balance={currentBalance}
        recipientName={currentPlayerProfile.name}
        onClose={closeRewardSheet}
        onRedeem={handleRedeem}
      />

      <RedemptionDeliverySheet
        redemption={selectedRedemption}
        reward={deliveryReward}
        redeemer={selectedRedemption ? players[selectedRedemption.redeemedBy] : null}
        offerer={deliveryReward ? players[deliveryReward.offeredBy] : null}
        onClose={closeDeliverySheet}
        onDeliver={handleDeliver}
      />

      <NewRewardModal
        open={createOpen}
        recipient={partner}
        onClose={closeCreateModal}
        onSubmit={(reward) => handleAddReward(reward.title, reward.cost)}
      />
    </>
  );
};

export default RewardsView;
