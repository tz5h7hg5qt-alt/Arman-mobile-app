
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { colors } from '../theme/colors';
import { useLanguage } from '../i18n/LanguageContext';
import { useTransactions } from '../context/TransactionContext';
import { useSavings } from '../context/SavingsContext';

interface Props {
  onAddTransaction: () => void;
  onOpenTransactions: () => void;
}

type Tab = 'home' | 'stats' | 'transfers' | 'savings' | 'profile' | 'currency';

interface CurrencyApiResponse {
  result: string;
  base_code: string;
  time_last_update_utc: string;
  rates: {
    USD: number;
    EUR: number;
    RUB: number;
  };
}

export const HomeScreen = ({
  onAddTransaction,
  onOpenTransactions,
}: Props) => {
  const { t, language } = useLanguage();

  const {
    transactions,
    balance,
    totalIncome,
    totalExpense,
    loading,
  } = useTransactions();

  const {
    goals,
    loading: savingsLoading,
    addGoal,
    addDeposit,
    deleteGoal,
    updateGoal,
  } = useSavings();

  const [activeTab, setActiveTab] = useState<Tab>('home');

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');

  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositNote, setDepositNote] = useState('');

  const [historyGoalId, setHistoryGoalId] = useState<string | null>(null);

  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTarget, setEditTarget] = useState('');

  // ВАЛЮТА БАҒАМЫ
  const [currencyRates, setCurrencyRates] =
    useState<CurrencyApiResponse | null>(null);
  const [currencyLoading, setCurrencyLoading] = useState(false);
  const [currencyError, setCurrencyError] = useState('');

  const isRu = language === 'ru';
  const isKk = language === 'kk';

  const label = (kk: string, ru: string, en: string) => {
    if (isRu) return ru;
    if (isKk) return kk;
    return en;
  };

  const formatMoney = (amount: number) =>
    `${amount.toLocaleString('ru-RU')} ₸`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString(
      isRu ? 'ru-RU' : isKk ? 'kk-KZ' : 'en-US'
    );

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString(
      isRu ? 'ru-RU' : isKk ? 'kk-KZ' : 'en-US',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    );

  // ВАЛЮТА БАҒАМЫН ЖҮКТЕУ
  const loadCurrencyRates = async () => {
    try {
      setCurrencyLoading(true);
      setCurrencyError('');

      const response = await fetch(
        'https://open.er-api.com/v6/latest/KZT'
      );

      if (!response.ok) {
        throw new Error('Network error');
      }

      const data: CurrencyApiResponse = await response.json();

      if (data.result !== 'success') {
        throw new Error('Currency data unavailable');
      }

      setCurrencyRates(data);
    } catch (error) {
      setCurrencyError(
        label(
          'Валюта бағамын жүктеу мүмкін болмады. Интернетті тексер.',
          'Не удалось загрузить курс валют. Проверьте интернет.',
          'Could not load currency rates. Check your internet connection.'
        )
      );
    } finally {
      setCurrencyLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'currency' && !currencyRates) {
      loadCurrencyRates();
    }
  }, [activeTab]);

  const getTransactionTitle = (item: typeof transactions[number]) => {
    if (item.type === 'transfer_in') {
      return item.counterparty || label(
        'Кіріс аударымы',
        'Входящий перевод',
        'Incoming transfer'
      );
    }

    if (item.type === 'transfer_out') {
      return item.counterparty || label(
        'Шығыс аударымы',
        'Исходящий перевод',
        'Outgoing transfer'
      );
    }

    return item.description || item.category;
  };

  const getTransactionType = (type: string) => {
    switch (type) {
      case 'income':
        return label('Кіріс', 'Доход', 'Income');
      case 'expense':
        return label('Шығыс', 'Расход', 'Expense');
      case 'transfer_in':
        return label('Сізге аударылды', 'Вам перевели', 'Received');
      case 'transfer_out':
        return label('Сіз аудардыңыз', 'Вы перевели', 'Sent');
      default:
        return '';
    }
  };

  const isPositive = (type: string) =>
    type === 'income' || type === 'transfer_in';

  // ОПЕРАЦИЯЛАР
  const renderTransaction = (item: typeof transactions[number]) => (
    <View style={styles.txItem} key={item.id}>
      <View style={styles.txIcon}>
        <Ionicons
          name={
            item.type === 'income'
              ? 'arrow-down-circle-outline'
              : item.type === 'expense'
              ? 'cart-outline'
              : 'swap-horizontal-outline'
          }
          size={24}
          color={colors.primary}
        />
      </View>

      <View style={styles.txInfo}>
        <Text style={styles.txTitle} numberOfLines={1}>
          {getTransactionTitle(item)}
        </Text>

        <Text style={styles.txDate}>
          {getTransactionType(item.type)} · {formatDate(item.date)}
        </Text>
      </View>

      <Text
        style={[
          styles.txAmount,
          isPositive(item.type) ? styles.txIncome : styles.txExpense,
        ]}
        numberOfLines={1}
      >
        {isPositive(item.type) ? '+' : '-'}
        {formatMoney(item.amount)}
      </Text>
    </View>
  );

  // БАСТЫ БЕТ
  const renderHome = () => (
    <>
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {t('greeting')} 👋
        </Text>

        <Text style={styles.subGreeting}>
          {label(
            'Қаржылық жағдайыңыз',
            'Ваше финансовое положение',
            'Your financial overview'
          )}
        </Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.cardTitle}>{t('balance')}</Text>

        <Text style={styles.cardBalance}>
          {formatMoney(balance)}
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>
              ↓ {t('income')}
            </Text>

            <Text style={styles.statIncome}>
              + {formatMoney(totalIncome)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>
              ↑ {t('expense')}
            </Text>

            <Text style={styles.statExpense}>
              - {formatMoney(totalExpense)}
            </Text>
          </View>
        </View>
      </View>

      {/* ЕКІ БАТЫРМА БІР ҚАТАРДА */}
      <View style={styles.mainButtonsRow}>
        <TouchableOpacity
          style={[styles.mainActionButton, styles.addButton]}
          onPress={onAddTransaction}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={21} color="#FFFFFF" />

          <Text style={styles.mainActionText}>
            {label('Операция қосу', 'Добавить операцию', 'Add transaction')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainActionButton, styles.currencyButton]}
          onPress={() => setActiveTab('currency')}
          activeOpacity={0.8}
        >
          <Ionicons name="trending-up-outline" size={21} color="#FFFFFF" />

          <Text style={styles.mainActionText}>
            {label('Валюта бағамы', 'Курс валют', 'Exchange rates')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {t('recent')}
        </Text>

        <TouchableOpacity
          style={styles.allButton}
          onPress={onOpenTransactions}
        >
          <Text style={styles.allButtonText}>
            {label('Барлығы', 'Все', 'See all')}
          </Text>

          <Ionicons name="chevron-forward" size={15} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <Text style={styles.emptyText}>
          {label('Жүктелуде...', 'Загрузка...', 'Loading...')}
        </Text>
      ) : transactions.length === 0 ? (
        <Text style={styles.emptyText}>
          {label(
            'Әзірге операция жоқ. Бірінші операцияңызды қосыңыз.',
            'Операций пока нет. Добавьте первую операцию.',
            'No transactions yet. Add your first transaction.'
          )}
        </Text>
      ) : (
        transactions.slice(0, 10).map(renderTransaction)
      )}
    </>
  );

  // ВАЛЮТА БАҒАМЫ БЕТІ
  const renderCurrency = () => {
    const currencies = [
      {
        code: 'USD',
        name: label('АҚШ доллары', 'Доллар США', 'US Dollar'),
        flag: '🇺🇸',
        rate: currencyRates?.rates.USD,
      },
      {
        code: 'EUR',
        name: label('Еуро', 'Евро', 'Euro'),
        flag: '🇪🇺',
        rate: currencyRates?.rates.EUR,
      },
      {
        code: 'RUB',
        name: label('Ресей рублі', 'Российский рубль', 'Russian Ruble'),
        flag: '🇷🇺',
        rate: currencyRates?.rates.RUB,
      },
    ];

    return (
      <View>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setActiveTab('home')}
        >
          <Ionicons name="arrow-back" size={21} color={colors.primary} />
          <Text style={styles.backButtonText}>
            {label('Басты бет', 'Главная', 'Home')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.pageTitle}>
          {label('Валюта бағамы', 'Курс валют', 'Exchange rates')}
        </Text>

        <View style={styles.currencyInfoCard}>
          <Ionicons name="globe-outline" size={35} color={colors.primary} />

          <Text style={styles.currencyInfoTitle}>
            {label(
              'Теңгеге шаққандағы бағам',
              'Курс по отношению к тенге',
              'Exchange rate against tenge'
            )}
          </Text>

          <Text style={styles.currencyInfoSubtitle}>
            {label(
              '1 шетел валютасының теңгедегі құны',
              'Стоимость 1 единицы валюты в тенге',
              'Value of 1 foreign currency unit in KZT'
            )}
          </Text>
        </View>

        {currencyLoading && !currencyRates ? (
          <View style={styles.currencyLoading}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.emptyText}>
              {label('Бағам жүктелуде...', 'Загрузка курса...', 'Loading rates...')}
            </Text>
          </View>
        ) : null}

        {currencyError ? (
          <View style={styles.currencyError}>
            <Ionicons name="alert-circle-outline" size={22} color="#C62828" />
            <Text style={styles.currencyErrorText}>{currencyError}</Text>
          </View>
        ) : null}

        {currencyRates && currencies.map(currency => {
          const tengeRate =
            currency.rate && currency.rate > 0
              ? 1 / currency.rate
              : 0;

          return (
            <View style={styles.currencyCard} key={currency.code}>
              <View style={styles.currencyLeft}>
                <Text style={styles.currencyFlag}>{currency.flag}</Text>

                <View>
                  <Text style={styles.currencyCode}>
                    {currency.code}
                  </Text>
                  <Text style={styles.currencyName}>
                    {currency.name}
                  </Text>
                </View>
              </View>

              <View style={styles.currencyRight}>
                <Text style={styles.currencyValue}>
                  {tengeRate.toLocaleString('ru-RU', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ₸
                </Text>
                <Text style={styles.currencyUnit}>
                  1 {currency.code}
                </Text>
              </View>
            </View>
          );
        })}

        {currencyRates ? (
          <Text style={styles.currencyUpdateText}>
            {label('Соңғы жаңарту:', 'Последнее обновление:', 'Last updated:')}{' '}
            {currencyRates.time_last_update_utc}
          </Text>
        ) : null}

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadCurrencyRates}
          disabled={currencyLoading}
          activeOpacity={0.8}
        >
          {currencyLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Ionicons name="refresh-outline" size={21} color="#FFFFFF" />
          )}

          <Text style={styles.refreshButtonText}>
            {label('Бағамды жаңарту', 'Обновить курс', 'Refresh rates')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.currencyDisclaimer}>
          {label(
            'Ескерту: бағам ақпараттық мақсатта көрсетіледі және өзгеруі мүмкін.',
            'Примечание: курс приведён для информации и может изменяться.',
            'Note: rates are for information only and may change.'
          )}
        </Text>
      </View>
    );
  };

  // СТАТИСТИКА
  const renderStats = () => (
    <View>
      <Text style={styles.pageTitle}>
        {label('Статистика', 'Статистика', 'Statistics')}
      </Text>

      <View style={styles.balanceCard}>
        <Text style={styles.cardTitle}>{t('balance')}</Text>
        <Text style={styles.cardBalance}>{formatMoney(balance)}</Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="trending-up" size={26} color="#2E7D32" />
        <Text style={styles.infoTitle}>{t('income')}</Text>
        <Text style={styles.statIncomeLarge}>
          + {formatMoney(totalIncome)}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="trending-down" size={26} color="#C62828" />
        <Text style={styles.infoTitle}>{t('expense')}</Text>
        <Text style={styles.statExpenseLarge}>
          - {formatMoney(totalExpense)}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="receipt-outline" size={26} color={colors.primary} />
        <Text style={styles.infoTitle}>
          {label('Барлық операция саны', 'Всего операций', 'Total transactions')}
        </Text>
        <Text style={styles.statCount}>
          {transactions.length}
        </Text>
      </View>
    </View>
  );

  // АУДАРЫМДАР
  const renderTransfers = () => {
    const transfers = transactions.filter(
      item =>
        item.type === 'transfer_in' ||
        item.type === 'transfer_out'
    );

    return (
      <View>
        <Text style={styles.pageTitle}>
          {label('Аударымдар', 'Переводы', 'Transfers')}
        </Text>

        {transfers.length === 0 ? (
          <Text style={styles.emptyText}>
            {label(
              'Әзірге аударым жоқ',
              'Пока нет переводов',
              'No transfers yet'
            )}
          </Text>
        ) : (
          transfers.map(renderTransaction)
        )}
      </View>
    );
  };

  // ЖАҢА МАҚСАТ ҚОСУ
  const handleAddGoal = async () => {
    const amount = Number(goalTarget.replace(',', '.'));

    if (!goalTitle.trim() || !Number.isFinite(amount) || amount <= 0) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        label(
          'Мақсат атауы мен дұрыс соманы енгіз.',
          'Введите название цели и правильную сумму.',
          'Enter a goal name and a valid amount.'
        )
      );
      return;
    }

    try {
      await addGoal(goalTitle, amount);

      setGoalTitle('');
      setGoalTarget('');
      setShowGoalForm(false);

      Alert.alert(
        label('Дайын!', 'Готово!', 'Done!'),
        label(
          'Жинақ мақсаты қосылды.',
          'Цель накопления добавлена.',
          'Savings goal added.'
        )
      );
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : String(error));
    }
  };

  // ЖИНАҚҚА АҚША ҚОСУ
  const handleAddDeposit = async (goalId: string) => {
    const amount = Number(depositAmount.replace(',', '.'));

    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        label(
          'Дұрыс соманы енгіз.',
          'Введите правильную сумму.',
          'Enter a valid amount.'
        )
      );
      return;
    }

    try {
      await addDeposit(goalId, amount, depositNote);

      setDepositAmount('');
      setDepositNote('');
      setDepositGoalId(null);

      Alert.alert(
        label('Дайын!', 'Готово!', 'Done!'),
        label(
          'Ақша жинаққа қосылды.',
          'Деньги добавлены в накопление.',
          'Money added to savings.'
        )
      );
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : String(error));
    }
  };

  // МАҚСАТТЫ ӨЗГЕРТУ
  const handleEditGoal = async (goalId: string) => {
    const amount = Number(editTarget.replace(',', '.'));

    if (!editTitle.trim() || !Number.isFinite(amount) || amount <= 0) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        label(
          'Атауы мен сомасын дұрыс енгіз.',
          'Введите правильное название и сумму.',
          'Enter a valid name and amount.'
        )
      );
      return;
    }

    try {
      await updateGoal(goalId, editTitle, amount);

      setEditingGoalId(null);
      setEditTitle('');
      setEditTarget('');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : String(error));
    }
  };

  // МАҚСАТТЫ ӨШІРУ
  const confirmDeleteGoal = (goalId: string) => {
    Alert.alert(
      label('Жинақты өшіру', 'Удалить накопление', 'Delete savings goal'),
      label(
        'Бұл мақсат пен оның ақша салу тарихы өшіріледі. Жалғастырасыз ба?',
        'Цель и история пополнений будут удалены. Продолжить?',
        'This goal and its deposit history will be deleted. Continue?'
      ),
      [
        {
          text: label('Болдырмау', 'Отмена', 'Cancel'),
          style: 'cancel',
        },
        {
          text: label('Өшіру', 'Удалить', 'Delete'),
          style: 'destructive',
          onPress: () => {
            deleteGoal(goalId).catch(error => {
              Alert.alert('Error', String(error));
            });
          },
        },
      ]
    );
  };

  // ЖИНАҚТАР БӨЛІМІ
  const renderSavings = () => (
    <View>
      <Text style={styles.pageTitle}>
        {label('Менің жинақтарым', 'Мои накопления', 'My savings')}
      </Text>

      <View style={styles.savingsIntro}>
        <Ionicons name="trophy-outline" size={38} color={colors.primary} />

        <Text style={styles.infoTitle}>
          {label(
            'Арманың үшін ақша жина!',
            'Копи на свою мечту!',
            'Save for your dream!'
          )}
        </Text>

        <Text style={styles.subGreeting}>
          {label(
            'Мақсат қой, ақша қос және нәтижені бақыла.',
            'Поставь цель, добавляй деньги и следи за результатом.',
            'Set a goal, add money and track your progress.'
          )}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          setShowGoalForm(!showGoalForm);
          setEditingGoalId(null);
          setDepositGoalId(null);
        }}
      >
        <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />

        <Text style={styles.addButtonText}>
          {label('Жаңа мақсат қосу', 'Добавить новую цель', 'Add a new goal')}
        </Text>
      </TouchableOpacity>

      {showGoalForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {label('Жаңа жинақ мақсаты', 'Новая цель накопления', 'New savings goal')}
          </Text>

          <TextInput
            style={styles.input}
            value={goalTitle}
            onChangeText={setGoalTitle}
            placeholder={label('Мысалы: iPhone 17', 'Например: iPhone 17', 'Example: iPhone 17')}
            placeholderTextColor="#82958B"
          />

          <TextInput
            style={styles.input}
            value={goalTarget}
            onChangeText={setGoalTarget}
            placeholder={label('Қажетті сома (₸)', 'Нужная сумма (₸)', 'Target amount (₸)')}
            placeholderTextColor="#82958B"
            keyboardType="decimal-pad"
          />

          <View style={styles.formButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowGoalForm(false)}
            >
              <Text style={styles.cancelButtonText}>
                {label('Болдырмау', 'Отмена', 'Cancel')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleAddGoal}
            >
              <Text style={styles.saveButtonText}>
                {label('Сақтау', 'Сохранить', 'Save')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {savingsLoading ? (
        <Text style={styles.emptyText}>
          {label('Жинақтар жүктелуде...', 'Загрузка накоплений...', 'Loading savings...')}
        </Text>
      ) : goals.length === 0 ? (
        <Text style={styles.emptyText}>
          {label(
            'Әзірге жинақ мақсаты жоқ. Бірінші мақсатыңды қос!',
            'Пока нет целей. Добавь свою первую цель!',
            'No savings goals yet. Add your first goal!'
          )}
        </Text>
      ) : (
        goals.map(goal => {
          const totalSaved = goal.deposits.reduce(
            (sum, deposit) => sum + deposit.amount,
            0
          );

          const remaining = Math.max(goal.targetAmount - totalSaved, 0);

          const progress = Math.min(
            (totalSaved / goal.targetAmount) * 100,
            100
          );

          const remainingPercent = Math.max(100 - progress, 0);

          return (
            <View style={styles.goalCard} key={goal.id}>
              <View style={styles.goalHeader}>
                <View style={styles.goalIcon}>
                  <Ionicons
                    name="wallet-outline"
                    size={25}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.goalNameContainer}>
                  <Text style={styles.goalTitle}>
                    {goal.title}
                  </Text>

                  <Text style={styles.goalDate}>
                    {label('Мақсат сомасы:', 'Цель:', 'Target:')} {formatMoney(goal.targetAmount)}
                  </Text>
                </View>
              </View>

              <View style={styles.goalMoneyRow}>
                <View style={styles.goalMoneyItem}>
                  <Text style={styles.goalSmallLabel}>
                    {label('Жиналды', 'Накоплено', 'Saved')}
                  </Text>

                  <Text style={styles.goalSaved}>
                    {formatMoney(totalSaved)}
                  </Text>
                </View>

                <View style={[styles.goalMoneyItem, styles.goalRemainingBox]}>
                  <Text style={styles.goalSmallLabel}>
                    {label('Қалды', 'Осталось', 'Remaining')}
                  </Text>

                  <Text style={styles.goalRemaining}>
                    {formatMoney(remaining)}
                  </Text>
                </View>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]}
                />
              </View>

              <View style={styles.percentRow}>
                <Text style={styles.percentText}>
                  {label('Жиналды:', 'Собрано:', 'Completed:')} {progress.toFixed(1)}%
                </Text>

                <Text style={styles.percentText}>
                  {label('Қалды:', 'Осталось:', 'Left:')} {remainingPercent.toFixed(1)}%
                </Text>
              </View>

              {progress >= 100 && (
                <View style={styles.completedBox}>
                  <Ionicons name="checkmark-circle" size={19} color="#2E7D32" />
                  <Text style={styles.completedText}>
                    {label('Мақсат орындалды!', 'Цель достигнута!', 'Goal completed!')}
                  </Text>
                </View>
              )}

              {editingGoalId === goal.id && (
                <View style={styles.formCard}>
                  <Text style={styles.formTitle}>
                    {label('Мақсатты өзгерту', 'Изменить цель', 'Edit goal')}
                  </Text>

                  <TextInput
                    style={styles.input}
                    value={editTitle}
                    onChangeText={setEditTitle}
                    placeholder={label('Мақсат атауы', 'Название цели', 'Goal name')}
                    placeholderTextColor="#82958B"
                  />

                  <TextInput
                    style={styles.input}
                    value={editTarget}
                    onChangeText={setEditTarget}
                    placeholder={label('Қажетті сома', 'Нужная сумма', 'Target amount')}
                    keyboardType="decimal-pad"
                    placeholderTextColor="#82958B"
                  />

                  <View style={styles.formButtons}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => setEditingGoalId(null)}
                    >
                      <Text style={styles.cancelButtonText}>
                        {label('Болдырмау', 'Отмена', 'Cancel')}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.saveButton}
                      onPress={() => handleEditGoal(goal.id)}
                    >
                      <Text style={styles.saveButtonText}>
                        {label('Сақтау', 'Сохранить', 'Save')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {depositGoalId === goal.id && (
                <View style={styles.formCard}>
                  <Text style={styles.formTitle}>
                    {label('Ақша қосу', 'Пополнить накопление', 'Add money')}
                  </Text>

                  <TextInput
                    style={styles.input}
                    value={depositAmount}
                    onChangeText={setDepositAmount}
                    placeholder={label('Сома (₸)', 'Сумма (₸)', 'Amount (₸)')}
                    keyboardType="decimal-pad"
                    placeholderTextColor="#82958B"
                  />

                  <TextInput
                    style={styles.input}
                    value={depositNote}
                    onChangeText={setDepositNote}
                    placeholder={label('Ескерту (міндетті емес)', 'Заметка (необязательно)', 'Note (optional)')}
                    placeholderTextColor="#82958B"
                  />

                  <View style={styles.dateHint}>
                    <Ionicons name="time-outline" size={15} color={colors.textMuted} />

                    <Text style={styles.dateHintText}>
                      {label(
                        'Күн мен уақыт автоматты түрде сақталады.',
                        'Дата и время сохраняются автоматически.',
                        'Date and time are saved automatically.'
                      )}
                    </Text>
                  </View>

                  <View style={styles.formButtons}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => setDepositGoalId(null)}
                    >
                      <Text style={styles.cancelButtonText}>
                        {label('Болдырмау', 'Отмена', 'Cancel')}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.saveButton}
                      onPress={() => handleAddDeposit(goal.id)}
                    >
                      <Text style={styles.saveButtonText}>
                        {label('Ақша қосу', 'Добавить', 'Add')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              <View style={styles.goalActions}>
                <TouchableOpacity
                  style={styles.goalActionButton}
                  onPress={() => {
                    setDepositGoalId(depositGoalId === goal.id ? null : goal.id);
                    setEditingGoalId(null);
                    setDepositAmount('');
                    setDepositNote('');
                  }}
                >
                  <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
                  <Text style={styles.goalActionText}>
                    {label('Ақша қосу', 'Пополнить', 'Add')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.goalActionButton}
                  onPress={() => {
                    setHistoryGoalId(historyGoalId === goal.id ? null : goal.id);
                  }}
                >
                  <Ionicons name="time-outline" size={18} color={colors.primary} />
                  <Text style={styles.goalActionText}>
                    {label('Тарих', 'История', 'History')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.goalActionButton}
                  onPress={() => {
                    setEditingGoalId(goal.id);
                    setEditTitle(goal.title);
                    setEditTarget(String(goal.targetAmount));
                    setDepositGoalId(null);
                  }}
                >
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                  <Text style={styles.goalActionText}>
                    {label('Өзгерту', 'Изменить', 'Edit')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.goalActionButton}
                  onPress={() => confirmDeleteGoal(goal.id)}
                >
                  <Ionicons name="trash-outline" size={18} color="#C62828" />
                  <Text style={[styles.goalActionText, styles.deleteText]}>
                    {label('Өшіру', 'Удалить', 'Delete')}
                  </Text>
                </TouchableOpacity>
              </View>

              {historyGoalId === goal.id && (
                <View style={styles.historyBox}>
                  <Text style={styles.historyTitle}>
                    {label('Ақша салу тарихы', 'История пополнений', 'Deposit history')}
                  </Text>

                  {goal.deposits.length === 0 ? (
                    <Text style={styles.emptyHistory}>
                      {label(
                        'Әзірге ақша салынбаған.',
                        'Пополнений пока нет.',
                        'No deposits yet.'
                      )}
                    </Text>
                  ) : (
                    goal.deposits.map(deposit => (
                      <View style={styles.depositItem} key={deposit.id}>
                        <View style={styles.depositInfo}>
                          <Text style={styles.depositAmount}>
                            + {formatMoney(deposit.amount)}
                          </Text>

                          <Text style={styles.depositDate}>
                            {formatDateTime(deposit.date)}
                          </Text>

                          {deposit.note ? (
                            <Text style={styles.depositNote}>
                              {deposit.note}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>
          );
        })
      )}
    </View>
  );

  // ПРОФИЛЬ
  const renderProfile = () => (
    <View>
      <Text style={styles.pageTitle}>
        {label('Профиль', 'Профиль', 'Profile')}
      </Text>

      <View style={styles.infoCard}>
        <Ionicons
          name="person-circle-outline"
          size={60}
          color={colors.primary}
        />

        <Text style={styles.infoTitle}>
          {label('Жеке кабинет', 'Личный кабинет', 'Personal account')}
        </Text>

        <Text style={styles.subGreeting}>
          {label('Тіл:', 'Язык:', 'Language:')} {language.toUpperCase()}
        </Text>
      </View>

      <Text style={styles.emptyText}>
        {label(
          'Профиль баптауларын келесі кезеңде қосамыз.',
          'Настройки профиля добавим на следующем этапе.',
          'Profile settings will be added in the next stage.'
        )}
      </Text>
    </View>
  );

  // ТӨМЕНГІ МӘЗІР
  const tabs: {
    key: Tab;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    activeIcon: React.ComponentProps<typeof Ionicons>['name'];
    title: string;
  }[] = [
    {
      key: 'home',
      icon: 'home-outline',
      activeIcon: 'home',
      title: label('Басты', 'Главная', 'Home'),
    },
    {
      key: 'stats',
      icon: 'stats-chart-outline',
      activeIcon: 'stats-chart',
      title: label('Статистика', 'Статистика', 'Stats'),
    },
    {
      key: 'transfers',
      icon: 'swap-horizontal-outline',
      activeIcon: 'swap-horizontal',
      title: label('Аударым', 'Переводы', 'Transfers'),
    },
    {
      key: 'savings',
      icon: 'wallet-outline',
      activeIcon: 'wallet',
      title: label('Жинақ', 'Накопления', 'Savings'),
    },
    {
      key: 'profile',
      icon: 'person-outline',
      activeIcon: 'person',
      title: label('Профиль', 'Профиль', 'Profile'),
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'home' && renderHome()}
        {activeTab === 'currency' && renderCurrency()}
        {activeTab === 'stats' && renderStats()}
        {activeTab === 'transfers' && renderTransfers()}
        {activeTab === 'savings' && renderSavings()}
        {activeTab === 'profile' && renderProfile()}
      </ScrollView>

      <View style={styles.bottomBar}>
        {tabs.map(tab => {
          const active = activeTab === tab.key;

          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabButton}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={active ? tab.activeIcon : tab.icon}
                size={23}
                color={active ? colors.primary : '#82958B'}
              />

              <Text
                numberOfLines={1}
                style={[
                  styles.tabTitle,
                  active && styles.activeTabTitle,
                ]}
              >
                {tab.title}
              </Text>

              {active && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

// ДИЗАЙН
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    flex: 1,
  },

  content: {
    padding: 18,
    paddingBottom: 30,
  },

  header: {
    marginTop: 35,
    marginBottom: 22,
  },

  greeting: {
    fontSize: 25,
    fontWeight: 'bold',
    color: colors.primary,
  },

  subGreeting: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 6,
    lineHeight: 20,
  },

  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: 22,
    padding: 22,
    marginBottom: 20,
  },

  cardTitle: {
    color: colors.accent,
    fontSize: 14,
  },

  cardBalance: {
    color: colors.white,
    fontSize: 30,
    fontWeight: 'bold',
    marginVertical: 14,
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },

  statItem: {
    flex: 1,
    minWidth: 0,
  },

  divider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginHorizontal: 12,
  },

  statLabel: {
    color: colors.accent,
    fontSize: 12,
  },

  statIncome: {
    color: '#81C784',
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 7,
  },

  statExpense: {
    color: '#FF8A80',
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 7,
  },

  // ЕКІ БАТЫРМА
  mainButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },

  mainActionButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 58,
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    elevation: 3,
  },

  addButton: {
    backgroundColor: colors.primary,
  },

  currencyButton: {
    backgroundColor: '#247A63',
  },

  mainActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    flexShrink: 1,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    gap: 8,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },

  allButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F1EB',
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 11,
  },

  allButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 3,
  },

  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 15,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: colors.border,
  },

  txIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  txInfo: {
    flex: 1,
    minWidth: 0,
  },

  txTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },

  txDate: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 5,
  },

  txAmount: {
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 5,
    flexShrink: 0,
  },

  txIncome: {
    color: '#2E7D32',
  },

  txExpense: {
    color: '#C62828',
  },

  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    padding: 20,
    lineHeight: 21,
  },

  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 32,
    marginBottom: 20,
  },

  infoCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 14,
    gap: 10,
  },

  infoTitle: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },

  statIncomeLarge: {
    color: '#2E7D32',
    fontSize: 23,
    fontWeight: 'bold',
  },

  statExpenseLarge: {
    color: '#C62828',
    fontSize: 23,
    fontWeight: 'bold',
  },

  statCount: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: 'bold',
  },

  // ВАЛЮТА ДИЗАЙНЫ
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 30,
    paddingVertical: 8,
  },

  backButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },

  currencyInfoCard: {
    backgroundColor: '#E7F1EB',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 18,
    gap: 9,
  },

  currencyInfoTitle: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  currencyInfoSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },

  currencyLoading: {
    padding: 25,
    alignItems: 'center',
  },

  currencyError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#FDECEC',
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
  },

  currencyErrorText: {
    flex: 1,
    color: '#C62828',
    fontSize: 12,
  },

  currencyCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },

  currencyFlag: {
    fontSize: 30,
  },

  currencyCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },

  currencyName: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },

  currencyRight: {
    alignItems: 'flex-end',
  },

  currencyValue: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },

  currencyUnit: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },

  currencyUpdateText: {
    color: colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 15,
  },

  refreshButton: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 5,
  },

  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  currencyDisclaimer: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 15,
  },

  // ЖИНАҚТАР
  savingsIntro: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 19,
    marginBottom: 18,
    gap: 9,
  },

  formCard: {
    backgroundColor: '#F4F8F5',
    borderRadius: 16,
    padding: 15,
    marginBottom: 17,
    borderWidth: 1,
    borderColor: colors.border,
  },

  formTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
    marginBottom: 11,
  },

  formButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 3,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#E7EEE9',
    borderRadius: 11,
    padding: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },

  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 11,
    padding: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  goalCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },

  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  goalIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#E7F1EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  goalNameContainer: {
    flex: 1,
    minWidth: 0,
  },

  goalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },

  goalDate: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 5,
  },

  goalMoneyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 8,
  },

  goalMoneyItem: {
    flex: 1,
    minWidth: 0,
  },

  goalRemainingBox: {
    alignItems: 'flex-end',
  },

  goalSmallLabel: {
    color: colors.textMuted,
    fontSize: 11,
    marginBottom: 5,
  },

  goalSaved: {
    color: '#2E7D32',
    fontSize: 15,
    fontWeight: 'bold',
  },

  goalRemaining: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'right',
  },

  progressBackground: {
    height: 10,
    backgroundColor: '#E4EBE6',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#2E8B57',
    borderRadius: 10,
  },

  percentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 9,
    marginBottom: 15,
    gap: 5,
  },

  percentText: {
    fontSize: 10,
    color: colors.textMuted,
  },

  completedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F5E9',
    padding: 10,
    borderRadius: 10,
    gap: 7,
    marginBottom: 13,
  },

  completedText: {
    color: '#2E7D32',
    fontSize: 13,
    fontWeight: 'bold',
  },

  goalActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    gap: 8,
  },

  goalActionButton: {
    flexGrow: 1,
    flexBasis: '42%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F5F1',
    paddingVertical: 10,
    paddingHorizontal: 7,
    borderRadius: 10,
    gap: 5,
  },

  goalActionText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
  },

  deleteText: {
    color: '#C62828',
  },

  dateHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },

  dateHintText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 17,
  },

  historyBox: {
    backgroundColor: '#F5F8F6',
    borderRadius: 12,
    padding: 13,
    marginTop: 14,
  },

  historyTitle: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  emptyHistory: {
    color: colors.textMuted,
    fontSize: 12,
    paddingVertical: 8,
  },

  depositItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
  },

  depositInfo: {
    flex: 1,
  },

  depositAmount: {
    color: '#2E7D32',
    fontSize: 15,
    fontWeight: 'bold',
  },

  depositDate: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 4,
  },

  depositNote: {
    color: colors.text,
    fontSize: 12,
    marginTop: 4,
  },

  // ТӨМЕНГІ МӘЗІР
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8EEE9',
    paddingTop: 9,
    paddingBottom: 8,
    minHeight: 68,
    elevation: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  tabButton: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
  },

  tabTitle: {
    fontSize: 9,
    color: '#82958B',
    marginTop: 5,
    textAlign: 'center',
  },

  activeTabTitle: {
    color: colors.primary,
    fontWeight: 'bold',
  },

  activeIndicator: {
    width: 18,
    height: 3,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
});
