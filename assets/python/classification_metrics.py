"""Compute confusion metrics, keeping undefined values explicit."""


def confusion_metrics(tp, fp, fn, tn):
    def ratio(numerator, denominator):
        return numerator / denominator if denominator else None

    return {
        "precision": ratio(tp, tp + fp),
        "recall": ratio(tp, tp + fn),
        "accuracy": ratio(tp + tn, tp + fp + fn + tn),
        "f1": ratio(2 * tp, 2 * tp + fp + fn),
    }


def cohort(prevalence_percent):
    return (
        80 * prevalence_percent,
        5 * (100 - prevalence_percent),
        20 * prevalence_percent,
        95 * (100 - prevalence_percent),
    )


def percent(rate):
    return "undefined" if rate is None else f"{rate:.2%}"


if __name__ == "__main__":
    example = confusion_metrics(30, 20, 10, 140)
    print("Example: " + ", ".join(f"{key} {percent(example[key])}" for key in ["precision", "recall", "accuracy"])
          + f", F1 {percent(example['f1'])}")
    for prevalence in [10, 1]:
        tp, fp, fn, tn = cohort(prevalence)
        score = confusion_metrics(tp, fp, fn, tn)
        print(f"{prevalence}% prevalence: {tp} true flags, {fp} false flags, precision {percent(score['precision'])}")
    no_flags = confusion_metrics(0, 0, 40, 160)
    print(f"No flags: precision {percent(no_flags['precision'])}, recall {percent(no_flags['recall'])}")
