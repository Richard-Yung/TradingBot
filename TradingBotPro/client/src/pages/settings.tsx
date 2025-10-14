import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Settings as SettingsIcon, 
  Key, 
  Shield, 
  Bell, 
  Palette,
  DollarSign,
  Trash2,
  Plus,
  Languages,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ExchangeConfig {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "error";
  apiKey?: string;
  lastSync: string;
}

const exchangeSchema = z.object({
  name: z.string().min(1, "Nom de l'exchange requis"),
  apiKey: z.string().min(10, "Clé API invalide"),
  apiSecret: z.string().min(10, "Secret API invalide"),
  sandbox: z.boolean().default(true),
});

const tradingSettingsSchema = z.object({
  maxPositionSize: z.string().min(1, "Taille de position requise"),
  maxRiskPerTrade: z.string().min(1, "Risque par trade requis"),
  maxDailyLoss: z.string().min(1, "Perte journalière max requise"),
  enableStopLoss: z.boolean().default(true),
  enableTakeProfit: z.boolean().default(true),
  slippageTolerance: z.string().min(1, "Tolérance slippage requise"),
});

const userPreferencesSchema = z.object({
  language: z.enum(["fr", "en", "de"]),
  theme: z.enum(["light", "dark", "system"]),
  enableNotifications: z.boolean().default(true),
  emailNotifications: z.boolean().default(false),
  smsNotifications: z.boolean().default(false),
  telegramNotifications: z.boolean().default(false),
});

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("exchanges");

  // Mock exchanges data
  const { data: exchanges, isLoading: loadingExchanges } = useQuery<ExchangeConfig[]>({
    queryKey: ["/api/exchanges"],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      return [
        {
          id: "1",
          name: "Binance",
          status: "connected",
          lastSync: "Il y a 2 minutes",
        },
        {
          id: "2", 
          name: "MetaTrader 5",
          status: "connected",
          lastSync: "Il y a 5 minutes",
        },
        {
          id: "3",
          name: "OANDA",
          status: "disconnected",
          lastSync: "Il y a 2 heures",
        },
      ];
    },
  });

  const exchangeForm = useForm<z.infer<typeof exchangeSchema>>({
    resolver: zodResolver(exchangeSchema),
    defaultValues: {
      name: "",
      apiKey: "",
      apiSecret: "",
      sandbox: true,
    },
  });

  const tradingForm = useForm<z.infer<typeof tradingSettingsSchema>>({
    resolver: zodResolver(tradingSettingsSchema),
    defaultValues: {
      maxPositionSize: "1000",
      maxRiskPerTrade: "2",
      maxDailyLoss: "100",
      enableStopLoss: true,
      enableTakeProfit: true,
      slippageTolerance: "0.1",
    },
  });

  const preferencesForm = useForm<z.infer<typeof userPreferencesSchema>>({
    resolver: zodResolver(userPreferencesSchema),
    defaultValues: {
      language: "fr",
      theme: "system",
      enableNotifications: true,
      emailNotifications: false,
      smsNotifications: false,
      telegramNotifications: false,
    },
  });

  const addExchangeMutation = useMutation({
    mutationFn: async (data: z.infer<typeof exchangeSchema>) => {
      return apiRequest("POST", "/api/exchanges", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exchanges"] });
      exchangeForm.reset();
      toast({
        title: "Exchange Ajouté",
        description: "L'exchange a été configuré avec succès",
      });
    },
  });

  const updateTradingSettingsMutation = useMutation({
    mutationFn: async (data: z.infer<typeof tradingSettingsSchema>) => {
      return apiRequest("PATCH", "/api/trading-settings", data);
    },
    onSuccess: () => {
      toast({
        title: "Paramètres Sauvegardés",
        description: "Les paramètres de trading ont été mis à jour",
      });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: z.infer<typeof userPreferencesSchema>) => {
      return apiRequest("PATCH", "/api/user-preferences", data);
    },
    onSuccess: () => {
      toast({
        title: "Préférences Sauvegardées",
        description: "Vos préférences ont été mises à jour",
      });
    },
  });

  const deleteExchangeMutation = useMutation({
    mutationFn: async (exchangeId: string) => {
      return apiRequest("DELETE", `/api/exchanges/${exchangeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exchanges"] });
      toast({
        title: "Exchange Supprimé",
        description: "L'exchange a été retiré de votre compte",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected": return "bg-green-500";
      case "disconnected": return "bg-yellow-500";
      case "error": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const tabs = [
    { id: "exchanges", label: "Exchanges", icon: Key },
    { id: "trading", label: "Trading", icon: DollarSign },
    { id: "preferences", label: "Préférences", icon: Palette },
    { id: "security", label: "Sécurité", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="flex h-[calc(100vh-73px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold" data-testid="settings-title">
              Paramètres
            </h1>

            {/* Navigation des onglets */}
            <div className="flex space-x-1 p-1 bg-muted rounded-lg w-fit">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveTab(tab.id)}
                    data-testid={`tab-${tab.id}`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {tab.label}
                  </Button>
                );
              })}
            </div>

            {/* Onglet Exchanges */}
            {activeTab === "exchanges" && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Key className="h-5 w-5" />
                      <span>Configuration des Exchanges</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {loadingExchanges ? (
                      <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="h-16 bg-muted rounded animate-pulse"></div>
                        ))}
                      </div>
                    ) : exchanges ? (
                      <div className="space-y-4">
                        {exchanges.map((exchange) => (
                          <div
                            key={exchange.id}
                            className="flex items-center justify-between p-4 border border-border rounded-lg"
                            data-testid={`exchange-${exchange.name.toLowerCase()}`}
                          >
                            <div className="flex items-center space-x-4">
                              <div className={`w-3 h-3 rounded-full ${getStatusColor(exchange.status)}`}></div>
                              <div>
                                <h3 className="font-medium">{exchange.name}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {exchange.status === "connected" ? "Connecté" : 
                                   exchange.status === "disconnected" ? "Déconnecté" : "Erreur"} • {exchange.lastSync}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Badge className={`${getStatusColor(exchange.status)} text-white`}>
                                {exchange.status === "connected" ? "Actif" : "Inactif"}
                              </Badge>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="outline" size="sm" data-testid={`delete-${exchange.name.toLowerCase()}`}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Supprimer l'Exchange</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Êtes-vous sûr de vouloir supprimer {exchange.name} ? 
                                      Cette action supprimera toutes les positions et l'historique associés.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => deleteExchangeMutation.mutate(exchange.id)}
                                      className="bg-red-500 hover:bg-red-600"
                                    >
                                      Supprimer
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </CardContent>
                </Card>

                {/* Formulaire d'ajout d'exchange */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Plus className="h-5 w-5" />
                      <span>Ajouter un Exchange</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...exchangeForm}>
                      <form onSubmit={exchangeForm.handleSubmit(data => addExchangeMutation.mutate(data))} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={exchangeForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Exchange</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="exchange-select">
                                      <SelectValue placeholder="Sélectionner un exchange" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Binance">Binance</SelectItem>
                                    <SelectItem value="Kraken">Kraken</SelectItem>
                                    <SelectItem value="OANDA">OANDA</SelectItem>
                                    <SelectItem value="MetaTrader 5">MetaTrader 5</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={exchangeForm.control}
                            name="sandbox"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2">
                                <FormControl>
                                  <Switch 
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    data-testid="sandbox-toggle"
                                  />
                                </FormControl>
                                <div>
                                  <FormLabel>Mode Sandbox</FormLabel>
                                  <FormDescription>
                                    Utiliser l'environnement de test
                                  </FormDescription>
                                </div>
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={exchangeForm.control}
                            name="apiKey"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Clé API</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="password" 
                                    placeholder="Votre clé API" 
                                    {...field}
                                    data-testid="api-key-input"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={exchangeForm.control}
                            name="apiSecret"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Secret API</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="password" 
                                    placeholder="Votre secret API" 
                                    {...field}
                                    data-testid="api-secret-input"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <Button 
                          type="submit" 
                          disabled={addExchangeMutation.isPending}
                          data-testid="add-exchange-button"
                        >
                          {addExchangeMutation.isPending ? "Ajout..." : "Ajouter Exchange"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Onglet Trading */}
            {activeTab === "trading" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5" />
                    <span>Paramètres de Trading</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...tradingForm}>
                    <form onSubmit={tradingForm.handleSubmit(data => updateTradingSettingsMutation.mutate(data))} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={tradingForm.control}
                          name="maxPositionSize"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Taille Max Position ($)</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="max-position-size" />
                              </FormControl>
                              <FormDescription>
                                Montant maximum par position
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={tradingForm.control}
                          name="maxRiskPerTrade"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Risque Max par Trade (%)</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="max-risk-per-trade" />
                              </FormControl>
                              <FormDescription>
                                Pourcentage du capital risqué
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={tradingForm.control}
                          name="maxDailyLoss"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Perte Journalière Max ($)</FormLabel>
                              <FormControl>
                                <Input {...field} data-testid="max-daily-loss" />
                              </FormControl>
                              <FormDescription>
                                Limite de perte par jour
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h3 className="font-medium">Protection du Capital</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <FormField
                            control={tradingForm.control}
                            name="enableStopLoss"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2">
                                <FormControl>
                                  <Switch 
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    data-testid="enable-stop-loss"
                                  />
                                </FormControl>
                                <div>
                                  <FormLabel>Stop Loss Automatique</FormLabel>
                                  <FormDescription>
                                    Activer les stop loss automatiques
                                  </FormDescription>
                                </div>
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={tradingForm.control}
                            name="enableTakeProfit"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2">
                                <FormControl>
                                  <Switch 
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    data-testid="enable-take-profit"
                                  />
                                </FormControl>
                                <div>
                                  <FormLabel>Take Profit Automatique</FormLabel>
                                  <FormDescription>
                                    Activer les prises de bénéfices automatiques
                                  </FormDescription>
                                </div>
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={tradingForm.control}
                            name="slippageTolerance"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Tolérance Slippage (%)</FormLabel>
                                <FormControl>
                                  <Input {...field} data-testid="slippage-tolerance" />
                                </FormControl>
                                <FormDescription>
                                  Tolérance de glissement de prix
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <Button 
                        type="submit" 
                        disabled={updateTradingSettingsMutation.isPending}
                        data-testid="save-trading-settings"
                      >
                        {updateTradingSettingsMutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            )}

            {/* Onglet Préférences */}
            {activeTab === "preferences" && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Languages className="h-5 w-5" />
                      <span>Préférences Utilisateur</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...preferencesForm}>
                      <form onSubmit={preferencesForm.handleSubmit(data => updatePreferencesMutation.mutate(data))} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={preferencesForm.control}
                            name="language"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Langue</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="language-select">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="fr">Français</SelectItem>
                                    <SelectItem value="en">English</SelectItem>
                                    <SelectItem value="de">Deutsch</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={preferencesForm.control}
                            name="theme"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Thème</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="theme-select">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="light">Clair</SelectItem>
                                    <SelectItem value="dark">Sombre</SelectItem>
                                    <SelectItem value="system">Système</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <Separator />

                        <div className="space-y-4">
                          <h3 className="font-medium flex items-center space-x-2">
                            <Bell className="h-4 w-4" />
                            <span>Notifications</span>
                          </h3>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                              control={preferencesForm.control}
                              name="enableNotifications"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2">
                                  <FormControl>
                                    <Switch 
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                      data-testid="enable-notifications"
                                    />
                                  </FormControl>
                                  <div>
                                    <FormLabel>Notifications Générales</FormLabel>
                                    <FormDescription>
                                      Activer toutes les notifications
                                    </FormDescription>
                                  </div>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={preferencesForm.control}
                              name="emailNotifications"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2">
                                  <FormControl>
                                    <Switch 
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                      data-testid="email-notifications"
                                    />
                                  </FormControl>
                                  <div>
                                    <FormLabel>Notifications Email</FormLabel>
                                    <FormDescription>
                                      Recevoir les alertes par email
                                    </FormDescription>
                                  </div>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        <Button 
                          type="submit" 
                          disabled={updatePreferencesMutation.isPending}
                          data-testid="save-preferences"
                        >
                          {updatePreferencesMutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Onglet Sécurité */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <span>Paramètres de Sécurité</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <h3 className="font-medium text-yellow-800 dark:text-yellow-200">
                          Sécurité des API
                        </h3>
                      </div>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        Vos clés API sont chiffrées et stockées de manière sécurisée. 
                        Ne partagez jamais vos clés avec des tiers.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-medium">Alertes de Sécurité</h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Alertes de connexion suspecte</Label>
                            <p className="text-sm text-muted-foreground">
                              Être notifié en cas de connexion inhabituelle
                            </p>
                          </div>
                          <Switch defaultChecked data-testid="suspicious-login-alerts" />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Alertes de perte importante</Label>
                            <p className="text-sm text-muted-foreground">
                              Notification en cas de perte supérieure à 5%
                            </p>
                          </div>
                          <Switch defaultChecked data-testid="loss-alerts" />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Vérification 2FA pour trades</Label>
                            <p className="text-sm text-muted-foreground">
                              Demander confirmation pour trades supérieurs à $1000
                            </p>
                          </div>
                          <Switch data-testid="2fa-trades" />
                        </div>
                      </div>
                    </div>

                    <Button variant="outline" data-testid="rotate-api-keys">
                      Régénérer les Clés API
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}