import ChartsPanel from '../../components/ChartsPanel';
import { ErrorAlert, Loading } from '../../components/ui';
import useFetch from '../../hooks/useFetch';
import { analyticsApi, mlApi } from '../../services/api';

export default function Analytics() {
  const charts = useFetch(() => analyticsApi.charts());
  const model = useFetch(() => mlApi.info());

  return (
    <>
      <h4 className="text-navy mb-3">Analytics</h4>
      {charts.loading ? <Loading /> : charts.error ? <ErrorAlert message={charts.error} onRetry={charts.reload} /> : <ChartsPanel data={charts.data} />}

      <div className="card-civic mt-4">
        <h6 className="text-navy">Classification model</h6>
        {model.loading ? <Loading /> : model.error ? <div className="small text-muted">{model.error}</div> : (
          <dl className="row small mb-0">
            <dt className="col-sm-4">Algorithm</dt><dd className="col-sm-8">{model.data.algorithm}</dd>
            <dt className="col-sm-4">Training data</dt><dd className="col-sm-8">{model.data.training_rows} rows. {model.data.data_note}</dd>
            <dt className="col-sm-4">Hand-written test accuracy</dt>
            <dd className="col-sm-8">{(model.data.handwritten_test_accuracy * 100).toFixed(1)}% on only {model.data.handwritten_test_samples} sentences</dd>
            <dt className="col-sm-4">Caveat</dt><dd className="col-sm-8">{model.data.caveat}</dd>
          </dl>
        )}
      </div>
    </>
  );
}
