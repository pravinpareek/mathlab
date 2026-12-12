"""Monitor training and validation errors, then select a checkpoint."""


def reduction(before, after):
    return (before - after) / before if before > 0 else None


def split_losses(epoch, training_only_target):
    shared_error = 2 * 0.5**epoch
    training_error = training_only_target * 0.875**epoch
    validation_error = training_only_target - training_error
    return (shared_error**2 + training_error**2) / 2, (shared_error**2 + validation_error**2) / 2


def best_checkpoint(validation_losses):
    return min(range(len(validation_losses)), key=validation_losses.__getitem__, default=None)


if __name__ == "__main__":
    for training_only_target in (0, 2):
        pairs = [split_losses(epoch, training_only_target) for epoch in range(13)]
        selected = best_checkpoint([validation for _, validation in pairs])
        training, validation = pairs[selected]
        print(f"Target {training_only_target}: epoch {selected}, training {training:.7g}, validation {validation:.7g}")
    print(f"Relative loss reduction from 2 to 1.5: {reduction(2, 1.5):.0%}")
