import React, { ReactElement, useEffect } from 'react';
import Head from 'next/head'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import dayjs from "dayjs";
import {useAppDispatch, useAppSelector} from "../../stores/hooks";
import {useRouter} from "next/router";
import { fetch } from '../../stores/stocks/stocksSlice'
import dataFormatter from '../../helpers/dataFormatter';
import LayoutAuthenticated from "../../layouts/Authenticated";
import {getPageTitle} from "../../config";
import SectionTitleLineWithButton from "../../components/SectionTitleLineWithButton";
import SectionMain from "../../components/SectionMain";
import CardBox from "../../components/CardBox";
import BaseButton from "../../components/BaseButton";
import BaseDivider from "../../components/BaseDivider";
import {mdiChartTimelineVariant} from "@mdi/js";
import {SwitchField} from "../../components/SwitchField";
import FormField from "../../components/FormField";

const StocksView = () => {
    const router = useRouter()
    const dispatch = useAppDispatch()
    const { stocks } = useAppSelector((state) => state.stocks)

    const { id } = router.query;

    function removeLastCharacter(str) {
      console.log(str,`str`)
      return str.slice(0, -1);
    }

    useEffect(() => {
        dispatch(fetch({ id }));
    }, [dispatch, id]);

    return (
      <>
          <Head>
              <title>{getPageTitle('View stocks')}</title>
          </Head>
          <SectionMain>
            <SectionTitleLineWithButton icon={mdiChartTimelineVariant} title={removeLastCharacter('View stocks')} main>
                <BaseButton
                  color='info'
                  label='Edit'
                  href={`/stocks/stocks-edit/?id=${id}`}
                />
            </SectionTitleLineWithButton>
            <CardBox>

                <div className={'mb-4'}>
                    <p className={'block font-bold mb-2'}>Symbol</p>
                    <p>{stocks?.symbol}</p>
                </div>

                <div className={'mb-4'}>
                    <p className={'block font-bold mb-2'}>CompanyName</p>
                    <p>{stocks?.company_name}</p>
                </div>

                <div className={'mb-4'}>
                  <p className={'block font-bold mb-2'}>CurrentPrice</p>
                  <p>{stocks?.current_price || 'No data'}</p>
                </div>

                <div className={'mb-4'}>
                  <p className={'block font-bold mb-2'}>MarketCap</p>
                  <p>{stocks?.market_cap || 'No data'}</p>
                </div>

                <>
                    <p className={'block font-bold mb-2'}>Alerts Stock</p>
                    <CardBox
                      className='mb-6 border border-gray-300 rounded overflow-hidden'
                      hasTable
                    >
                        <div className='overflow-x-auto'>
                            <table>
                            <thead>
                            <tr>

                                <th>PriceThreshold</th>

                                <th>IsActive</th>

                            </tr>
                            </thead>
                            <tbody>
                            {stocks.alerts_stock && Array.isArray(stocks.alerts_stock) &&
                              stocks.alerts_stock.map((item: any) => (
                                <tr key={item.id} onClick={() => router.push(`/alerts/alerts-view/?id=${item.id}`)}>

                                    <td data-label="price_threshold">
                                        { item.price_threshold }
                                    </td>

                                    <td data-label="is_active">
                                        { dataFormatter.booleanFormatter(item.is_active) }
                                    </td>

                                </tr>
                              ))}
                            </tbody>
                        </table>
                        </div>
                        {!stocks?.alerts_stock?.length && <div className={'text-center py-4'}>No data</div>}
                    </CardBox>
                </>

                <>
                    <p className={'block font-bold mb-2'}>Transactions Stock</p>
                    <CardBox
                      className='mb-6 border border-gray-300 rounded overflow-hidden'
                      hasTable
                    >
                        <div className='overflow-x-auto'>
                            <table>
                            <thead>
                            <tr>

                                <th>TransactionType</th>

                                <th>Amount</th>

                                <th>Quantity</th>

                                <th>TransactionDate</th>

                            </tr>
                            </thead>
                            <tbody>
                            {stocks.transactions_stock && Array.isArray(stocks.transactions_stock) &&
                              stocks.transactions_stock.map((item: any) => (
                                <tr key={item.id} onClick={() => router.push(`/transactions/transactions-view/?id=${item.id}`)}>

                                    <td data-label="transaction_type">
                                        { item.transaction_type }
                                    </td>

                                    <td data-label="amount">
                                        { item.amount }
                                    </td>

                                    <td data-label="quantity">
                                        { item.quantity }
                                    </td>

                                    <td data-label="transaction_date">
                                        { dataFormatter.dateTimeFormatter(item.transaction_date) }
                                    </td>

                                </tr>
                              ))}
                            </tbody>
                        </table>
                        </div>
                        {!stocks?.transactions_stock?.length && <div className={'text-center py-4'}>No data</div>}
                    </CardBox>
                </>

                <BaseDivider />

                <BaseButton
                    color='info'
                    label='Back'
                    onClick={() => router.push('/stocks/stocks-list')}
                />
              </CardBox>
          </SectionMain>
      </>
    );
};

StocksView.getLayout = function getLayout(page: ReactElement) {
    return (
      <LayoutAuthenticated>
          {page}
      </LayoutAuthenticated>
    )
}

export default StocksView;
